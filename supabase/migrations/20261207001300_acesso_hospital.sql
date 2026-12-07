-- =====================================================================
-- Acesso só de dentro do hospital (exceto Gestão NIR)
--
-- Quando "acesso_restrito_hospital" está ligado, Central, Enfermagem/setores e
-- maqueiros só têm permissão se:
--   (a) a requisição vem da rede de internet do hospital (IP em "redes_hospital"), ou
--   (b) confirmaram pelo GPS que estão dentro do raio do hospital (validar_local),
--       o que libera o acesso por "acesso_validade_horas" (padrão: 12 h, um plantão).
-- A trava fica em papel_atual(), setor_atual() e meu_maqueiro(): sem liberação, o
-- banco trata o usuário como sem permissão em todas as telas, RPCs e no tempo real.
-- Perfis de nível gestão (Gestão NIR e perfis personalizados de nível gestão) nunca são travados.
-- =====================================================================

insert into public.configuracoes (chave, valor) values
  ('acesso_restrito_hospital', 'false'),
  ('redes_hospital', '[]'),
  ('acesso_validade_horas', '12')
on conflict (chave) do nothing;

-- Registro de cada liberação por GPS (consulta da gestão e auditoria)
create table if not exists public.liberacoes_local (
  id           uuid primary key default gen_random_uuid(),
  usuario_id   uuid not null references auth.users(id),
  validado_em  timestamptz not null default now(),
  liberado_ate timestamptz not null,
  lat          double precision,
  lng          double precision,
  precisao_m   double precision,
  distancia_m  numeric,
  ip           text
);
create index if not exists liberacoes_local_usuario_idx on public.liberacoes_local (usuario_id, liberado_ate desc);
alter table public.liberacoes_local enable row level security;
revoke all on public.liberacoes_local from public, anon, authenticated;
create or replace trigger liberacoes_local_sem_exclusao before delete on public.liberacoes_local
for each row execute function public.trg_bloquear_exclusao();

-- IP de quem está fazendo a requisição (cabeçalhos repassados pelo Supabase)
create or replace function public.ip_requisicao()
returns text
language sql stable
set search_path = public, pg_temp
as $$
  select nullif(btrim(coalesce(
    h ->> 'cf-connecting-ip',
    split_part(h ->> 'x-forwarded-for', ',', 1),
    h ->> 'x-real-ip'
  )), '')
  from (select coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json as h) x;
$$;

create or replace function public.acesso_local_liberado()
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select
    not public.config_bool('acesso_restrito_hospital', false)
    or exists (select 1 from public.perfis p where p.id = auth.uid() and p.papel = 'gestao')
    or coalesce(public.ip_requisicao() in (
         select jsonb_array_elements_text(c.valor) from public.configuracoes c
         where c.chave = 'redes_hospital' and jsonb_typeof(c.valor) = 'array'), false)
    or exists (select 1 from public.liberacoes_local l where l.usuario_id = auth.uid() and l.liberado_ate > now());
$$;

-- A trava: sem liberação, nenhum papel (exceto gestão) é reconhecido
create or replace function public.papel_atual()
returns text
language sql stable security definer
set search_path = public, pg_temp
as $$
  select p.papel from public.perfis p
  where p.id = auth.uid() and p.ativo and (p.papel = 'gestao' or public.acesso_local_liberado());
$$;

create or replace function public.setor_atual()
returns uuid
language sql stable security definer
set search_path = public, pg_temp
as $$
  select p.setor_id from public.perfis p
  where p.id = auth.uid() and p.ativo and p.papel = 'setor' and public.acesso_local_liberado();
$$;

create or replace function public.meu_maqueiro()
returns uuid
language sql stable security definer
set search_path = public, pg_temp
as $$
  select p.maqueiro_id from public.perfis p
  where p.id = auth.uid() and p.ativo and p.papel = 'maqueiro' and public.acesso_local_liberado();
$$;

-- Situação do acesso de quem está logado (o front decide se pede o GPS)
create or replace function public.acesso_local_status()
returns jsonb
language sql stable security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'restrito', public.config_bool('acesso_restrito_hospital', false),
    'isento', exists (select 1 from public.perfis p where p.id = auth.uid() and p.papel = 'gestao'),
    'liberado', public.acesso_local_liberado(),
    'ip', public.ip_requisicao(),
    'pela_rede', coalesce(public.ip_requisicao() in (
        select jsonb_array_elements_text(c.valor) from public.configuracoes c
        where c.chave = 'redes_hospital' and jsonb_typeof(c.valor) = 'array'), false),
    'liberado_ate', (select max(l.liberado_ate) from public.liberacoes_local l where l.usuario_id = auth.uid() and l.liberado_ate > now()),
    'hospital_configurado', exists (select 1 from public.configuracoes where chave = 'hospital_lat')
                            and exists (select 1 from public.configuracoes where chave = 'hospital_lng')
  );
$$;

-- Confirma pelo GPS que a pessoa está no hospital e libera o acesso por algumas horas
create or replace function public.validar_local(p_lat double precision, p_lng double precision, p_precisao double precision default null)
returns jsonb
language plpgsql volatile security definer
set search_path = public, pg_temp
as $$
declare
  v_lat numeric;
  v_lng numeric;
  v_raio numeric := public.config_num('hospital_raio_m', 300);
  v_horas numeric := greatest(1, least(24, public.config_num('acesso_validade_horas', 12)));
  v_dist double precision;
  v_ate timestamptz;
begin
  if not exists (select 1 from public.perfis p where p.id = auth.uid() and p.ativo) then
    raise exception 'Usuário sem acesso ativo.' using errcode = '42501';
  end if;
  if p_lat is null or p_lng is null then
    raise exception 'Localização não informada.';
  end if;
  select (valor #>> '{}')::numeric into v_lat from public.configuracoes where chave = 'hospital_lat';
  select (valor #>> '{}')::numeric into v_lng from public.configuracoes where chave = 'hospital_lng';
  if v_lat is null or v_lng is null then
    raise exception 'A localização do hospital ainda não foi configurada pela gestão.';
  end if;
  v_dist := public.distancia_m(p_lat, p_lng, v_lat::double precision, v_lng::double precision);
  if v_dist > v_raio + least(coalesce(p_precisao, 0), 100) then
    raise exception 'Você está a % m do hospital. O sistema só pode ser usado dentro do hospital.', round(v_dist::numeric);
  end if;
  v_ate := now() + make_interval(mins => (v_horas * 60)::int);
  insert into public.liberacoes_local (usuario_id, liberado_ate, lat, lng, precisao_m, distancia_m, ip)
  values (auth.uid(), v_ate, p_lat, p_lng, p_precisao, round(v_dist::numeric, 1), public.ip_requisicao());
  return jsonb_build_object('liberado', true, 'liberado_ate', v_ate, 'distancia_m', round(v_dist::numeric));
end;
$$;

revoke execute on function public.ip_requisicao(), public.acesso_local_liberado() from public, anon, authenticated;
revoke execute on function public.acesso_local_status(), public.validar_local(double precision, double precision, double precision) from public, anon;
grant execute on function public.acesso_local_status(), public.validar_local(double precision, double precision, double precision) to authenticated;
