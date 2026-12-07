import { supabase } from '@/lib/supabase';
import { mensagemErro } from '@/lib/erros';

export type StatusAcessoLocal = {
  restrito: boolean;
  isento: boolean;
  liberado: boolean;
  ip: string | null;
  pela_rede: boolean;
  liberado_ate: string | null;
  hospital_configurado: boolean;
};

export type ResultadoAcesso = { liberado: true } | { liberado: false; mensagem: string; ip: string | null };

export async function statusAcessoLocal(): Promise<StatusAcessoLocal> {
  const { data, error } = await supabase.rpc('acesso_local_status' as never);
  if (error) throw error;
  return data as unknown as StatusAcessoLocal;
}

function posicao(): Promise<GeolocationPosition> {
  return new Promise((ok, falha) => {
    if (!navigator.geolocation) return falha(new Error('Este aparelho não informa a localização.'));
    navigator.geolocation.getCurrentPosition(ok, (e) =>
      falha(new Error(e.code === 1 ? 'A localização está bloqueada no navegador. Permita o acesso à localização e tente de novo.' : 'Não foi possível obter a localização.')),
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  });
}

/**
 * Confirma se a pessoa pode usar o sistema (acesso só de dentro do hospital, exceto Gestão NIR):
 * libera direto pela rede do hospital ou por uma liberação ainda válida; senão, pede o GPS.
 */
export async function verificarAcessoLocal(): Promise<ResultadoAcesso> {
  let st: StatusAcessoLocal;
  try {
    st = await statusAcessoLocal();
  } catch (e) {
    return { liberado: false, mensagem: mensagemErro(e), ip: null };
  }
  if (!st.restrito || st.isento || st.liberado) return { liberado: true };
  try {
    const p = await posicao();
    const { error } = await supabase.rpc('validar_local' as never, { p_lat: p.coords.latitude, p_lng: p.coords.longitude, p_precisao: p.coords.accuracy } as never);
    if (error) throw error;
    return { liberado: true };
  } catch (e) {
    return { liberado: false, mensagem: mensagemErro(e), ip: st.ip };
  }
}
