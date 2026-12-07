import { useState } from 'react';
import { Botao, Carregando } from '@/components/ui';
import { TelaEntrada } from '@/components/Marca';
import { useAuth } from './AuthProvider';

/** Mostrada para quem não é da Gestão NIR enquanto o sistema confirma que a pessoa está no hospital. */
export function TelaAcessoHospital() {
  const { acesso, tentarAcessoDeNovo, sair } = useAuth();
  const [tentando, setTentando] = useState(false);
  if (acesso.estado === 'verificando') return <Carregando texto="Confirmando que você está no hospital…" />;
  return (
    <TelaEntrada titulo="Acesso só dentro do hospital" subtitulo="Chamados de Maqueiros">
      <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-900">
        <p className="text-sm text-slate-700 dark:text-slate-200">
          O sistema só pode ser usado dentro da Casa de Saúde São Lucas. Para liberar, faça <b>uma</b> das opções:
        </p>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-200">
          <li>Conecte o aparelho à <b>rede (Wi-Fi ou cabo) do hospital</b>.</li>
          <li>
            <b>Permita o acesso à localização</b> no navegador (ícone de cadeado ao lado do endereço) e esteja dentro do hospital.
          </li>
        </ol>
        {acesso.mensagem && (
          <p role="alert" className="rounded-lg bg-orange-50 p-3 text-sm text-orange-900 dark:bg-orange-950 dark:text-orange-100">
            {acesso.mensagem}
          </p>
        )}
        <Botao
          tamanho="lg"
          className="w-full"
          carregando={tentando}
          onClick={async () => {
            setTentando(true);
            await tentarAcessoDeNovo();
            setTentando(false);
          }}
        >
          Tentar de novo
        </Botao>
        <button type="button" onClick={() => sair()} className="w-full text-center text-sm font-semibold text-slate-600 underline dark:text-slate-300">
          Sair
        </button>
        {acesso.ip && <p className="text-center text-xs text-slate-400">Rede deste aparelho: {acesso.ip}</p>}
      </div>
    </TelaEntrada>
  );
}
