import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { supabase, definirAtorNome, obterAtorNome } from '@/lib/supabase';
import { definirOffsetServidor } from '@/lib/tempo';
import { DOMINIO_LOGIN } from '@/lib/constantes';
import { normalizar } from '@/lib/regras';
import type { Perfil, PerfilAcesso } from '@/types/database';
import { statusAcessoLocal, verificarAcessoLocal } from './acessoLocal';

import type { Papel } from '@/lib/telas';
export type { Papel };

type Ctx = {
  carregando: boolean;
  sessao: Session | null;
  perfil: (Perfil & { papel: Papel }) | null;
  setorNome: string | null;
  /** perfil personalizado (Configurações → Perfis), quando o usuário tem um */
  perfilAcesso: PerfilAcesso | null;
  atorNome: string;
  semPerfil: boolean;
  /** cadastro feito pela própria pessoa, ainda não aprovado pela gestão */
  pendente: boolean;
  /** acesso só de dentro do hospital (Gestão NIR é sempre liberada) */
  acesso: Acesso;
  tentarAcessoDeNovo: () => Promise<void>;
  entrar: (usuario: string, senha: string, nome: string) => Promise<void>;
  sair: () => Promise<void>;
};

export type Acesso = { estado: 'verificando' | 'liberado' | 'bloqueado'; mensagem?: string; ip?: string | null };

const AuthCtx = createContext<Ctx | null>(null);

export async function sincronizarRelogio() {
  const enviado = Date.now();
  const { data } = await supabase.rpc('agora_servidor');
  if (data) definirOffsetServidor(data as string, enviado, Date.now());
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [sessao, setSessao] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Ctx['perfil']>(null);
  const [setorNome, setSetorNome] = useState<string | null>(null);
  const [perfilAcesso, setPerfilAcesso] = useState<PerfilAcesso | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [semPerfil, setSemPerfil] = useState(false);
  const [pendente, setPendente] = useState(false);
  const [atorNome, setAtorNome] = useState(obterAtorNome());
  const [acesso, setAcesso] = useState<Acesso>({ estado: 'verificando' });

  // Dados que dependem de permissão (setor, perfil personalizado): só depois do acesso liberado
  const carregarExtras = useCallback(async (data: Perfil) => {
    if (data.perfil_acesso_id) {
      const { data: pa } = await supabase.from('perfis_acesso').select('*').eq('id', data.perfil_acesso_id).maybeSingle();
      setPerfilAcesso(pa ?? null);
    } else setPerfilAcesso(null);
    if (data.setor_id) {
      const { data: st } = await supabase.from('setores').select('nome').eq('id', data.setor_id).maybeSingle();
      setSetorNome(st?.nome ?? null);
    } else setSetorNome(null);
  }, []);

  const liberarAcesso = useCallback(
    async (data: Perfil) => {
      if (data.papel === 'gestao') {
        setAcesso({ estado: 'liberado' });
      } else {
        setAcesso({ estado: 'verificando' });
        const r = await verificarAcessoLocal();
        setAcesso(r.liberado ? { estado: 'liberado' } : { estado: 'bloqueado', mensagem: r.mensagem, ip: r.ip });
        if (!r.liberado) return;
      }
      await carregarExtras(data);
    },
    [carregarExtras],
  );

  const carregarPerfil = useCallback(async (s: Session | null) => {
    if (!s) {
      setPerfil(null);
      setSetorNome(null);
      setPerfilAcesso(null);
      setSemPerfil(false);
      setPendente(false);
      return;
    }
    const { data } = await supabase.from('perfis').select('*').eq('id', s.user.id).maybeSingle();
    if (!data || !data.ativo) {
      setPerfil(null);
      setSemPerfil(true);
      setPendente(!!data && !data.aprovado_em);
      return;
    }
    setSemPerfil(false);
    setPendente(false);
    setPerfil(data as Ctx['perfil']);
    await liberarAcesso(data);
    sincronizarRelogio().catch(() => undefined);
  }, [liberarAcesso]);

  const tentarAcessoDeNovo = useCallback(async () => {
    if (perfil) await liberarAcesso(perfil);
  }, [perfil, liberarAcesso]);

  // A liberação pelo GPS vence (ex.: 12 h) e a pessoa pode sair da rede do hospital: confere de tempos em tempos
  useEffect(() => {
    if (!perfil || perfil.papel === 'gestao' || acesso.estado !== 'liberado') return;
    const conferir = async () => {
      try {
        const st = await statusAcessoLocal();
        if (st.restrito && !st.liberado) await liberarAcesso(perfil);
      } catch {
        /* sem conexão: confere na próxima */
      }
    };
    const t = setInterval(conferir, 10 * 60 * 1000);
    return () => clearInterval(t);
  }, [perfil, acesso.estado, liberarAcesso]);

  useEffect(() => {
    let ativo = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!ativo) return;
      setSessao(data.session);
      await carregarPerfil(data.session);
      if (ativo) setCarregando(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((evento, s) => {
      setSessao(s);
      if (evento === 'SIGNED_OUT') {
        setPerfil(null);
        qc.clear();
      }
      if (evento === 'SIGNED_IN' || evento === 'USER_UPDATED') {
        // fora do callback para não travar o cliente de auth
        setTimeout(() => carregarPerfil(s), 0);
      }
    });
    const t = setInterval(() => sincronizarRelogio().catch(() => undefined), 10 * 60 * 1000);
    return () => {
      ativo = false;
      sub.subscription.unsubscribe();
      clearInterval(t);
    };
  }, [carregarPerfil, qc]);

  const entrar = useCallback(
    async (usuario: string, senha: string, nome: string) => {
      definirAtorNome(nome);
      setAtorNome(nome.trim());
      const email = `${normalizar(usuario)}@${DOMINIO_LOGIN}`;
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
      if (error) throw error;
      setSessao(data.session);
      await carregarPerfil(data.session);
    },
    [carregarPerfil],
  );

  const sair = useCallback(async () => {
    await supabase.auth.signOut();
    definirAtorNome('');
    setAtorNome('');
    setPerfil(null);
    qc.clear();
  }, [qc]);

  const valor = useMemo<Ctx>(
    () => ({ carregando, sessao, perfil, setorNome, perfilAcesso, atorNome, semPerfil, pendente, acesso, tentarAcessoDeNovo, entrar, sair }),
    [carregando, sessao, perfil, setorNome, perfilAcesso, atorNome, semPerfil, pendente, acesso, tentarAcessoDeNovo, entrar, sair],
  );
  return <AuthCtx.Provider value={valor}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error('useAuth fora do AuthProvider');
  return c;
}

/** Perfil garantido (usar apenas dentro de rotas protegidas). */
export function usePerfil() {
  const { perfil, atorNome, setorNome, perfilAcesso } = useAuth();
  if (!perfil) throw new Error('Sem perfil');
  return {
    ...perfil,
    perfilAcesso,
    atorNome: atorNome || perfil.nome,
    setorNome: setorNome ?? (perfil.papel === 'setor' ? perfil.nome : null),
  };
}
