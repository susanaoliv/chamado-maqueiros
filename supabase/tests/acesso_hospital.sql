-- =====================================================================
-- Testes: acesso só de dentro do hospital (exceto Gestão NIR).
-- Roda em transação e desfaz tudo no final (ROLLBACK).
-- =====================================================================
\set ON_ERROR_STOP 1
begin;

create or replace function pg_temp.como(p_uid uuid, p_ip text default null) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', coalesce(p_uid::text, ''), true);
  perform set_config('request.headers',
    case when p_ip is null then '{"x-ator-nome":"Teste"}' else json_build_object('x-ator-nome', 'Teste', 'x-forwarded-for', p_ip || ', 10.0.0.1')::text end, true);
end $$;

create or replace function pg_temp.checa(p_cond boolean, p_nome text) returns void language plpgsql as $$
begin
  if not coalesce(p_cond, false) then raise exception 'FALHOU: %', p_nome; end if;
  raise notice 'ok: %', p_nome;
end $$;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000d1', 'ah_gestao@maqueiros.cssl'),
  ('00000000-0000-0000-0000-0000000000d2', 'ah_tel@maqueiros.cssl'),
  ('00000000-0000-0000-0000-0000000000d3', 'ah_uti@maqueiros.cssl'),
  ('00000000-0000-0000-0000-0000000000d4', 'ah_maq@maqueiros.cssl');
insert into public.perfis (id, usuario, papel, setor_id, maqueiro_id, nome) values
  ('00000000-0000-0000-0000-0000000000d1', 'ah_gestao', 'gestao', null, null, 'Gestão'),
  ('00000000-0000-0000-0000-0000000000d2', 'ah_tel', 'telefonista', null, null, 'Central'),
  ('00000000-0000-0000-0000-0000000000d3', 'ah_uti', 'setor', (select id from public.setores where nome = 'UTI 1'), null, 'UTI 1'),
  ('00000000-0000-0000-0000-0000000000d4', 'ah_maq', 'maqueiro', null, (select id from public.maqueiros order by nome limit 1), 'Maq');

insert into public.configuracoes (chave, valor) values ('hospital_lat', '-5.8013'), ('hospital_lng', '-35.2105'), ('hospital_raio_m', '300')
on conflict (chave) do update set valor = excluded.valor;

-- 1) Trava desligada: tudo como antes
select pg_temp.como('00000000-0000-0000-0000-0000000000d2');
select pg_temp.checa(public.papel_atual() = 'telefonista', 'trava desligada: Central funciona de qualquer lugar');

-- 2) Trava ligada, sem rede e sem GPS: só a gestão passa
update public.configuracoes set valor = 'true' where chave = 'acesso_restrito_hospital';
update public.configuracoes set valor = '["200.10.20.30"]' where chave = 'redes_hospital';
select pg_temp.como('00000000-0000-0000-0000-0000000000d2', '177.1.1.1');
select pg_temp.checa(public.papel_atual() is null, 'fora do hospital: Central sem permissão');
select pg_temp.como('00000000-0000-0000-0000-0000000000d3', '177.1.1.1');
select pg_temp.checa(public.papel_atual() is null and public.setor_atual() is null, 'fora do hospital: setor sem permissão');
select pg_temp.como('00000000-0000-0000-0000-0000000000d4', '177.1.1.1');
select pg_temp.checa(public.papel_atual() is null and public.meu_maqueiro() is null, 'fora do hospital: maqueiro sem permissão');
select pg_temp.como('00000000-0000-0000-0000-0000000000d1', '177.1.1.1');
select pg_temp.checa(public.papel_atual() = 'gestao', 'Gestão NIR acessa de qualquer lugar');

-- RLS de verdade: a Central fora do hospital não lê chamados nem consegue abrir um
select pg_temp.como('00000000-0000-0000-0000-0000000000d2', '177.1.1.1');
set local role authenticated;
do $$ begin
  perform pg_temp.checa((select count(*) from public.setores) = 0, 'fora do hospital: leitura bloqueada pelo RLS');
  begin
    perform public.abrir_chamado(p_tipo => 'Exame', p_setor_origem_id => (select id from public.setores limit 1), p_paciente => 'X');
    raise exception 'FALHOU: abriu chamado fora do hospital';
  exception when others then
    if sqlerrm like 'FALHOU%' then raise; end if;
    raise notice 'ok: fora do hospital: abrir chamado é recusado (%)', left(sqlerrm, 60);
  end;
end $$;
reset role;

-- 3) Rede do hospital (IP) libera na hora
select pg_temp.como('00000000-0000-0000-0000-0000000000d2', '200.10.20.30');
select pg_temp.checa(public.papel_atual() = 'telefonista', 'na rede do hospital: Central liberada');
select pg_temp.checa((public.acesso_local_status() ->> 'pela_rede')::boolean, 'status informa liberação pela rede');

-- 4) GPS: longe é recusado; perto libera por algumas horas
select pg_temp.como('00000000-0000-0000-0000-0000000000d3', '177.1.1.1');
set local role authenticated;
do $$ begin
  begin
    perform public.validar_local(-5.8400, -35.2105, 20);
    raise exception 'FALHOU: liberou a 4 km do hospital';
  exception when others then
    if sqlerrm like 'FALHOU%' then raise; end if;
    perform pg_temp.checa(sqlerrm like '%só pode ser usado dentro do hospital%', 'GPS longe do hospital é recusado');
  end;
  -- precisão ruim (ex.: computador) não "estica" o raio além de 100 m
  begin
    perform public.validar_local(-5.8013, -35.2160, 5000);
    raise exception 'FALHOU: precisão de 5 km liberou a 600 m';
  exception when others then
    if sqlerrm like 'FALHOU%' then raise; end if;
    raise notice 'ok: precisão ruim não amplia o raio';
  end;
  perform pg_temp.checa((public.validar_local(-5.8020, -35.2110, 15) ->> 'liberado')::boolean, 'GPS dentro do raio libera');
  perform pg_temp.checa(public.papel_atual() = 'setor' and public.setor_atual() is not null, 'setor liberado após o GPS');
  perform pg_temp.checa((select count(*) from public.setores) > 0, 'leitura volta a funcionar após o GPS');
end $$;
reset role;

-- 5) A liberação vence
update public.liberacoes_local set liberado_ate = now() - interval '1 minute' where usuario_id = '00000000-0000-0000-0000-0000000000d3';
select pg_temp.como('00000000-0000-0000-0000-0000000000d3', '177.1.1.1');
select pg_temp.checa(public.papel_atual() is null, 'liberação vencida volta a travar');

-- 6) Ninguém lê nem apaga o registro das liberações direto
select pg_temp.como('00000000-0000-0000-0000-0000000000d1');
set local role authenticated;
do $$ begin
  begin
    perform 1 from public.liberacoes_local;
    raise exception 'FALHOU: tabela de liberações acessível';
  exception when insufficient_privilege then
    raise notice 'ok: liberações só pelas funções do sistema';
  end;
end $$;
reset role;

select 'ACESSO NO HOSPITAL: TODOS OS TESTES PASSARAM' as resultado;
rollback;
