// Treinamento: app do maqueiro (celular)

const conteudo = (titulo, sub, itens, arq, extra) => ({
  montar: (s, h) => {
    h.tituloSlide(s, titulo, sub);
    h.listaIcones(s, itens, 0.6, 1.85, 7.6, 1.15);
    h.celular(s, arq, 9.6, 1.55, 5.25);
    if (extra) extra(s, h);
  },
});

module.exports = {
  titulo: 'Chamados de Maqueiros · Treinamento do app do maqueiro',
  arquivo: 'Treinamento_Maqueiros_App.pptx',
  rodape: 'Chamados de Maqueiros · App do maqueiro · Casa de Saúde São Lucas',
  icones: {
    play: 'MdPlayCircle', bell: 'MdNotificationsActive', run: 'MdDirectionsRun', ok: 'MdCheckCircle', fila: 'MdFormatListNumbered',
    pessoa: 'MdPerson', senha: 'MdLock', celular: 'MdSmartphone', cadastro: 'MdPersonAdd', gps: 'MdGpsFixed', escala: 'MdEvent',
    central: 'MdPhoneInTalk', som: 'MdVolumeUp', tela: 'MdScreenLockPortrait', bateria: 'MdBatteryChargingFull', tempo: 'MdTimer',
    mapa: 'MdPlace', alerta: 'MdWarning', aceitar: 'MdThumbUp', recusar: 'MdThumbDown', espera: 'MdHourglassTop', retomar: 'MdReplay',
    fim: 'MdFlag', urgente: 'MdPriorityHigh', cc: 'MdLocalHospital', cafe: 'MdLocalCafe', desligar: 'MdPowerSettingsNew', ajuda: 'MdHelp',
    registro: 'MdFactCheck',
  },
  secoes: [
    {
      titulo: 'Abertura',
      slides: [
        {
          layout: 'CAPA',
          montar: (s, { C }) => {
            s.addText('App do Maqueiro', { x: 0.7, y: 2.75, w: 8.2, h: 1.1, fontSize: 48, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: 'Título' });
            s.addText('Treinamento · Chamados de Maqueiros no celular', { x: 0.7, y: 3.85, w: 8.2, h: 0.6, fontSize: 24, color: 'B2E0DC', margin: 0, isTextBox: true, objectName: 'Subtítulo' });
            s.addText('Receber, aceitar e concluir chamados direto no celular', { x: 0.7, y: 4.7, w: 8.2, h: 0.5, fontSize: 16, italic: true, color: C.background1, margin: 0, isTextBox: true });
            s.addText('chamado-maqueiros.vercel.app', { x: 0.7, y: 6.4, w: 6, h: 0.4, fontSize: 14, color: 'B2E0DC', margin: 0, isTextBox: true });
          },
          notas: 'Apresente o objetivo: os chamados agora chegam no celular do maqueiro, como num aplicativo de corrida. Duração sugerida: 25 minutos, com o vídeo de 4 minutos no final e um teste prático com o celular de cada um.',
        },
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'Como funciona', 'Como um aplicativo de corrida: o chamado vai para quem está livre');
            h.passos(s, [
              { icone: 'play', titulo: 'Inicie a jornada', texto: 'No hospital, com GPS e dentro da escala.' },
              { icone: 'bell', titulo: 'Receba o chamado', texto: 'Toca e vibra. Você tem 90 segundos para responder.' },
              { icone: 'run', titulo: 'Faça o transporte', texto: 'Avise cada etapa pelo app: chegada, espera, retomada.' },
              { icone: 'ok', titulo: 'Conclua', texto: 'Você volta a ficar livre e entra de novo na fila.' },
            ], 2.0);
            h.caixa(s, 'A fila é justa: o chamado é oferecido a quem está LIVRE HÁ MAIS TEMPO', 0.6, 5.35, 12.1, 0.8, h.C.accent1);
          },
          notas: 'Explique a fila: quem está livre há mais tempo recebe primeiro. Se recusar ou não responder em 90 segundos, o chamado passa para o próximo. Urgente vai para todos ao mesmo tempo.',
        },
      ],
    },
    {
      titulo: 'Começando o plantão',
      slides: [
        {
          ...conteudo('Entrar e instalar o app', 'Use o seu celular, pelo navegador, sem baixar nada de loja', [
            { icone: 'pessoa', titulo: 'Usuário', texto: 'O seu primeiro nome, sem acento. Ex.: carlos.' },
            { icone: 'senha', titulo: 'Senha', texto: 'Senha inicial: usuário + @2026. Ex.: carlos@2026.' },
            { icone: 'cadastro', titulo: 'Sem acesso?', texto: 'Toque em "Cadastre-se", escolha "Maqueiro" e aguarde a aprovação da gestão.' },
            { icone: 'celular', titulo: 'Vire aplicativo', texto: 'Android: "Instalar app". iPhone (Safari): Compartilhar > Adicionar à Tela de Início.' },
          ], 'maq_login.jpg'),
          notas: 'Faça a instalação junto com a turma, no celular de cada um. Confira se o ícone do São Lucas apareceu na tela inicial.',
        },
        {
          ...conteudo('Iniciar a jornada', 'Sem jornada iniciada, você não recebe chamados', [
            { icone: 'play', titulo: 'INICIAR JORNADA', texto: 'Toque ao chegar ao hospital, no começo do plantão.' },
            { icone: 'gps', titulo: 'GPS', texto: 'O app confere se você está no hospital. Permita a localização quando o celular pedir.' },
            { icone: 'escala', titulo: 'Escala', texto: 'Você precisa estar na escala daquele horário.' },
            { icone: 'central', titulo: 'Troca, cobertura ou hora extra?', texto: 'Peça para a Central te habilitar antes de iniciar.' },
          ], 'maq_jornada.jpg'),
          notas: 'Se aparecer o aviso de fora da escala, a Central habilita pela tela Maqueiros. Se der erro de localização, verifique se o GPS está ligado e se o navegador tem permissão.',
        },
        {
          ...conteudo('Livre, aguardando chamado', 'Deixe o app pronto para tocar', [
            { icone: 'som', titulo: 'Ative o som', texto: 'Toque no aviso amarelo "ativar o som dos chamados".' },
            { icone: 'tela', titulo: 'App aberto na tela', texto: 'Mantenha o app aberto durante o plantão. A tela fica acesa sozinha.' },
            { icone: 'bateria', titulo: 'Celular carregado', texto: 'Comece o plantão com bateria e leve o carregador.' },
          ], 'maq_livre.jpg'),
          notas: 'Importante: nesta versão, o aviso toca com o app aberto na tela. Com o celular bloqueado no bolso, o aviso pode não chegar. Por isso o app mantém a tela acesa.',
        },
      ],
    },
    {
      titulo: 'Atendendo o chamado',
      slides: [
        {
          ...conteudo('Chegou um chamado', 'Toca, vibra e mostra tudo o que você precisa saber', [
            { icone: 'tempo', titulo: '90 segundos', texto: 'A barra e o contador mostram o tempo para responder.' },
            { icone: 'mapa', titulo: 'Buscar em / Levar para', texto: 'Setor e leito de origem e o destino do paciente.' },
            { icone: 'alerta', titulo: 'Avisos', texto: 'Recurso (maca, cadeira), ISOLAMENTO e OXIGÊNIO aparecem em destaque.', cor: 'EA580C' },
          ], 'maq_oferta.jpg'),
          notas: 'Mostre a tela de oferta. O paciente aparece só com as iniciais ou o número do atendimento, por proteção de dados, já que o celular é pessoal.',
        },
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'Aceitar ou recusar', 'Responda sempre: a fila depende de você');
            const col = (x, ic, cor, tit, linhas) => {
              s.addShape(h.pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.8, w: 4.0, h: 4.45, fill: { color: h.C.background2 }, line: { color: h.C.background2 }, rectRadius: 0.12, objectName: 'Cartão' });
              h.bolinha(s, ic, x + 0.3, 2.05, 0.75, cor);
              s.addText(tit, { x: x + 1.2, y: 2.1, w: 2.7, h: 0.65, fontSize: 22, bold: true, color: h.C.text2, margin: 0, valign: 'middle', isTextBox: true });
              s.addText(linhas.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < linhas.length - 1 } })),
                { x: x + 0.3, y: 3.0, w: 3.45, h: 3.1, fontSize: 14, color: h.C.text1, paraSpaceAfter: 6, valign: 'top', margin: 0, isTextBox: true });
            };
            col(0.6, 'aceitar', '16A34A', 'ACEITAR', ['O chamado passa a ser seu.', 'A Central e o setor veem o seu nome na hora.', 'Vá direto até o paciente.']);
            col(4.8, 'recusar', 'DC2626', 'Recusar', ['Escolha o motivo: em outro atendimento, necessidade pessoal, longe do setor, sem maca, problema de saúde ou outro.', 'Passa para o próximo da fila.', 'A recusa fica registrada.']);
            h.celular(s, 'maq_recusa.jpg', 9.6, 1.55, 5.25);
          },
          notas: 'Sem resposta em 90 segundos, o chamado também passa para o próximo e fica registrado como não respondido. Recusas e falta de resposta aparecem no Dashboard da gestão.',
        },
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'Etapas do transporte', 'Avise pelo app o que está acontecendo');
            h.listaIcones(s, [
              { icone: 'run', titulo: 'CHEGUEI · INICIAR TRANSPORTE', texto: 'Toque ao chegar ao paciente.' },
              { icone: 'espera', titulo: 'Aguardando enfermagem / maca', texto: 'Se precisar esperar, avise: isso explica o tempo parado.', cor: 'EA580C' },
              { icone: 'retomar', titulo: 'RETOMAR TRANSPORTE', texto: 'Quando liberar, siga com o paciente.' },
              { icone: 'fim', titulo: 'CONCLUIR CHAMADO', texto: 'Ao entregar o paciente no destino.', cor: '16A34A' },
            ], 0.6, 1.85, 6.0, 1.15);
            h.celular(s, 'maq_indo.jpg', 6.95, 1.55, 5.25);
            h.celular(s, 'maq_aguardando.jpg', 9.95, 1.55, 5.25);
          },
          notas: 'As etapas aparecem para a Central e para o setor em tempo real. O "aguardando enfermagem" é muito importante: mostra que a espera não foi do maqueiro.',
        },
        {
          ...conteudo('Concluindo o chamado', 'Paciente entregue? Conclua e volte para a fila', [
            { icone: 'fim', titulo: 'CONCLUIR CHAMADO', texto: 'Confirme o destino na janela e toque em "Concluir".', cor: '16A34A' },
            { icone: 'tempo', titulo: 'Passou de 20 minutos?', texto: 'O app pede o MOTIVO DO ATRASO antes de concluir.', cor: 'DC2626' },
            { icone: 'registro', titulo: 'Resumo do dia', texto: 'Concluídos, minutos em chamados e recusas, embaixo na tela.' },
          ], 'maq_concluir.jpg'),
          notas: 'Conclua só depois de entregar o paciente. Concluir antes distorce os tempos e tira o maqueiro da fila errada.',
        },
      ],
    },
    {
      titulo: 'Situações especiais',
      slides: [
        {
          ...conteudo('Urgente e Centro Cirúrgico', 'Regras especiais da fila', [
            { icone: 'urgente', titulo: 'CHAMADO URGENTE', texto: 'Vai para TODOS os maqueiros livres ao mesmo tempo. Quem aceitar primeiro leva.', cor: 'DC2626' },
            { icone: 'recusar', titulo: 'Outro aceitou antes?', texto: 'O chamado some da sua tela sozinho.' },
            { icone: 'cc', titulo: 'Maqueiros do CC', texto: 'Recebem chamados do CC. Em fins de semana e feriados, também os do hospital.' },
          ], 'maq_urgente.jpg'),
          notas: 'O cartão urgente tem borda vermelha. A regra do Centro Cirúrgico depende do setor de atuação cadastrado na escala de cada maqueiro.',
        },
        {
          ...conteudo('Intervalo e fim do plantão', 'Avise o app para não receber chamados', [
            { icone: 'cafe', titulo: 'Iniciar intervalo', texto: 'Durante o intervalo, você não recebe chamados.' },
            { icone: 'retomar', titulo: 'Voltar do intervalo', texto: 'Na volta, toque para entrar de novo na fila. O tempo fica registrado.' },
            { icone: 'desligar', titulo: 'Encerrar jornada', texto: 'No fim do plantão, toque e confirme. Você deixa de receber chamados.', cor: 'DC2626' },
          ], 'maq_intervalo.jpg'),
          notas: 'Esquecer de encerrar a jornada faz o sistema achar que você ainda está disponível. A Central também pode encerrar pela tela Maqueiros, se necessário.',
        },
      ],
    },
    {
      titulo: 'Encerramento',
      slides: [
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'Boas práticas no plantão', 'O que faz o app funcionar bem para todos');
            const itens = [
              ['tela', 'App aberto e som ativado', 'Do início ao fim do plantão.'],
              ['bateria', 'Celular carregado', 'Leve o carregador e cuide do GPS ligado.'],
              ['run', 'Etapas em tempo real', 'Toque em cada etapa na hora em que acontece.'],
              ['desligar', 'Intervalo e jornada', 'Marque o intervalo e encerre a jornada ao sair.'],
            ];
            itens.forEach(([ic, t, d], i) => {
              const x = 0.6 + (i % 2) * 6.15, y = 1.85 + Math.floor(i / 2) * 2.25;
              s.addShape(h.pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 5.95, h: 2.0, fill: { color: h.C.background2 }, line: { color: h.C.background2 }, rectRadius: 0.12, objectName: 'Cartão' });
              h.bolinha(s, ic, x + 0.3, y + 0.35, 0.8);
              s.addText([{ text: t, options: { bold: true, fontSize: 20, color: h.C.text2, breakLine: true } }, { text: d, options: { fontSize: 15, color: h.C.text1 } }],
                { x: x + 1.35, y: y + 0.3, w: 4.4, h: 1.45, margin: 0, valign: 'top', isTextBox: true });
            });
          },
          notas: 'Feche com as boas práticas e mostre o vídeo do app do maqueiro (cerca de 4 minutos). Depois, faça um teste prático: cada um inicia a jornada no próprio celular.',
        },
        {
          layout: 'ESCURO',
          montar: (s, h) => {
            h.bolinha(s, 'ajuda', 0.7, 1.6, 1.0, h.C.accent1);
            s.addText('Dúvidas?', { x: 0.7, y: 2.85, w: 8, h: 1.0, fontSize: 44, bold: true, color: h.C.background1, margin: 0, isTextBox: true, objectName: 'Título' });
            s.addText('Fale com a Central de Telefonistas ou com a Gestão NIR', { x: 0.7, y: 3.85, w: 8.2, h: 0.6, fontSize: 22, color: 'B2E0DC', margin: 0, isTextBox: true });
            s.addText('chamado-maqueiros.vercel.app', { x: 0.7, y: 4.8, w: 8, h: 0.5, fontSize: 20, bold: true, color: h.C.background1, margin: 0, isTextBox: true });
            s.addText('Casa de Saúde São Lucas', { x: 0.7, y: 6.4, w: 6, h: 0.4, fontSize: 14, color: 'B2E0DC', margin: 0, isTextBox: true });
          },
          notas: 'Abra para perguntas e confirme que todos conseguiram entrar e iniciar a jornada.',
        },
      ],
    },
  ],
};
