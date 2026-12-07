// Treinamento: Enfermagem e setores solicitantes (uso no computador)
const STATUS = [
  ['Aguardando maqueiro', 'EAB308', '1F2937', 'A Central ainda vai direcionar.'],
  ['Maqueiro acionado', '2563EB', 'FFFFFF', 'O nome do maqueiro aparece no cartão.'],
  ['Em atendimento', '7C3AED', 'FFFFFF', 'O transporte começou.'],
  ['Aguardando enfermagem', 'EA580C', 'FFFFFF', 'O maqueiro chegou: libere o paciente.'],
  ['Aguardando maca', '92400E', 'FFFFFF', 'Esperando maca ou cadeira.'],
  ['Concluído', '16A34A', 'FFFFFF', 'Vai para o Histórico de hoje.'],
  ['Atrasado', 'DC2626', 'FFFFFF', 'Passou de 20 minutos.'],
];

module.exports = {
  titulo: 'Chamados de Maqueiros · Treinamento Enfermagem e setores solicitantes',
  arquivo: 'Treinamento_Solicitantes_Chamados_de_Maqueiros.pptx',
  rodape: 'Chamados de Maqueiros · Enfermagem e setores solicitantes · Casa de Saúde São Lucas',
  icones: {
    setor: 'MdLocalHospital', central: 'MdPhoneInTalk', maca: 'MdAirlineSeatFlat', ok: 'MdCheckCircle', desktop: 'MdDesktopWindows',
    web: 'MdLanguage', pessoa: 'MdPerson', senha: 'MdLock', nome: 'MdBadge', add: 'MdAddCircle', lista: 'MdViewList', hist: 'MdHistory',
    campos: 'MdAssignment', alerta: 'MdWarning', tempo: 'MdTimer', cancelar: 'MdCancel', sair: 'MdLogout', chave: 'MdKey', olho: 'MdVisibility',
    ajuda: 'MdHelp', relogio: 'MdSchedule', registro: 'MdFactCheck',
  },
  secoes: [
    {
      titulo: 'Abertura',
      slides: [
        {
          layout: 'CAPA',
          montar: (s, { C }) => {
            s.addText('Chamados de Maqueiros', { x: 0.7, y: 2.75, w: 8.2, h: 1.1, fontSize: 48, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: 'Título' });
            s.addText('Treinamento · Enfermagem e setores solicitantes', { x: 0.7, y: 3.85, w: 8.2, h: 0.6, fontSize: 24, color: 'B2E0DC', margin: 0, isTextBox: true, objectName: 'Subtítulo' });
            s.addText('Como pedir e acompanhar o transporte de pacientes pelo computador', { x: 0.7, y: 4.7, w: 8.2, h: 0.5, fontSize: 16, italic: true, color: C.background1, margin: 0, isTextBox: true });
            s.addText('chamado-maqueiros.vercel.app', { x: 0.7, y: 6.4, w: 6, h: 0.4, fontSize: 14, color: 'B2E0DC', margin: 0, isTextBox: true });
          },
          notas: 'Apresente o objetivo do treinamento: a partir de agora, o setor pede o maqueiro direto pelo sistema, sem ligar para a Central, e acompanha tudo em tempo real. Duração sugerida: 20 minutos, com o vídeo de 4 minutos no final.',
        },
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'Como funciona', 'Do pedido do setor até o paciente no destino, tudo registrado com horário');
            h.passos(s, [
              { icone: 'setor', titulo: 'Setor pede', texto: 'A enfermagem abre o chamado no sistema, com paciente, leito e destino.' },
              { icone: 'central', titulo: 'Maqueiro é direcionado', texto: 'O app oferece ao maqueiro livre, ou a Central direciona.' },
              { icone: 'maca', titulo: 'Transporte', texto: 'O setor acompanha cada etapa em tempo real, sem atualizar a página.' },
              { icone: 'ok', titulo: 'Concluído', texto: 'Horários ficam registrados e entram nos indicadores do hospital.' },
            ], 2.0);
            h.caixa(s, 'Chamado registrado na hora = maqueiro mais rápido e paciente no horário do exame', 0.6, 5.35, 12.1, 0.8, h.C.accent1);
          },
          notas: 'Explique o fluxo em 4 passos. Reforce que tudo fica registrado: abertura, acionamento, início, término e quem fez cada etapa. Isso ajuda a resolver atrasos e a dimensionar a equipe de maqueiros.',
        },
      ],
    },
    {
      titulo: 'Acesso',
      slides: [
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'Abrindo o sistema', 'Dois caminhos, o mesmo sistema');
            const col = (x, ic, tit, txt, arq) => {
              h.bolinha(s, ic, x, 1.85, 0.62);
              s.addText([{ text: tit, options: { bold: true, fontSize: 18, color: h.C.text2, breakLine: true } }, { text: txt, options: { fontSize: 14, color: h.C.text1 } }],
                { x: x + 0.82, y: 1.78, w: 5.1, h: 0.95, margin: 0, valign: 'top', isTextBox: true });
              h.tela(s, arq, x, 2.95, 5.85, 3.29);
            };
            col(0.6, 'desktop', '1. Ícone na área de trabalho', 'Dê dois cliques no ícone "Maqueiros", com o símbolo do São Lucas.', 'enf_desktop.jpg');
            col(6.85, 'web', '2. Pelo Google Chrome', 'Digite chamado-maqueiros.vercel.app e aperte Enter. Salve nos favoritos.', 'enf_chrome.jpg');
          },
          notas: 'Mostre os dois caminhos. Nos computadores dos setores, o ícone Maqueiros fica na área de trabalho. Se não estiver, use o Chrome com o endereço. Peça para salvarem o endereço nos favoritos.',
        },
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'Entrando no sistema', 'Cada setor tem o seu usuário');
            h.listaIcones(s, [
              { icone: 'pessoa', titulo: 'Usuário', texto: 'Nome do setor, sem acento e sem espaço. Ex.: uti1, saojose, ps.' },
              { icone: 'senha', titulo: 'Senha', texto: 'Senha inicial: usuário + @2026. Ex.: uti1@2026.' },
              { icone: 'nome', titulo: 'Seu nome', texto: 'Digite o seu nome: ele fica registrado nos chamados que você abrir.' },
              { icone: 'chave', titulo: 'Trocar a senha', texto: 'Se a gestão orientar, use "Minha senha", no menu à esquerda.' },
            ], 0.6, 1.85, 4.9, 1.15);
            h.tela(s, 'enf_login.jpg', 5.75, 1.75, 6.95, 3.91);
          },
          notas: 'O login é do setor, não da pessoa. Por isso o campo "Seu nome" é tão importante: é ele que identifica quem abriu cada chamado. Combine com a equipe que todos preencham o nome.',
        },
      ],
    },
    {
      titulo: 'Abrir chamado',
      slides: [
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'A tela do seu setor', 'Você vê só os chamados do seu setor');
            h.tela(s, 'enf_concluido.jpg', 0.6, 1.75, 7.4, 4.16);
            h.listaIcones(s, [
              { icone: 'add', titulo: '+ NOVO CHAMADO', texto: 'Botão no topo, à direita, para pedir um maqueiro.' },
              { icone: 'lista', titulo: 'Em aberto', texto: 'Chamados ainda não concluídos, com o status de cada um.' },
              { icone: 'hist', titulo: 'Histórico de hoje', texto: 'O que já foi concluído ou cancelado no dia.' },
            ], 8.4, 1.85, 4.3, 1.35);
          },
          notas: 'Mostre a tela do setor. A lista Em aberto atualiza sozinha. O indicador "ao vivo" no canto inferior esquerdo mostra que a atualização em tempo real está ativa.',
        },
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'Abrindo um chamado', 'Clique em "+ NOVO CHAMADO" e preencha');
            h.tela(s, 'enf_form.jpg', 5.75, 1.75, 6.95, 3.91);
            s.addText([
              { text: 'Tipo de chamado', options: { bullet: { type: 'number' }, breakLine: true } },
              { text: 'Leito de origem (o setor já vem preenchido)', options: { bullet: { type: 'number' }, breakLine: true } },
              { text: 'Setor de destino', options: { bullet: { type: 'number' }, breakLine: true } },
              { text: 'Nome do paciente ou nº do atendimento', options: { bullet: { type: 'number' }, breakLine: true } },
              { text: 'Nome de quem está solicitando', options: { bullet: { type: 'number' }, breakLine: true } },
              { text: 'Recurso e prioridade', options: { bullet: { type: 'number' }, breakLine: true } },
              { text: 'Isolamento e oxigênio', options: { bullet: { type: 'number' }, breakLine: true } },
              { text: 'Observação, se precisar', options: { bullet: { type: 'number' } } },
            ], { x: 0.6, y: 1.8, w: 4.9, h: 3.6, fontSize: 16, color: h.C.text1, paraSpaceAfter: 6, valign: 'top', margin: 0, isTextBox: true });
            h.caixa(s, 'Confira tudo e clique em REGISTRAR CHAMADO', 0.6, 5.55, 4.9, 0.7, h.C.accent1);
          },
          notas: 'Faça uma demonstração ao vivo, se possível. A data e a hora de abertura são marcadas pelo sistema. Recurso: maca, cadeira de rodas, cama, só acompanhamento ou outro. Prioridade: rotina, prioritário ou urgente. Urgente vai para todos os maqueiros livres ao mesmo tempo, então use só quando for realmente urgente.',
        },
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'Atenção aos campos', 'O sistema não deixa enviar com informação faltando');
            const card = (x, y, ic, tit, txt, cor) => {
              s.addShape(h.pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 3.55, h: 1.55, fill: { color: h.C.background2 }, line: { color: h.C.background2 }, rectRadius: 0.1, objectName: 'Cartão' });
              h.bolinha(s, ic, x + 0.2, y + 0.22, 0.55, cor);
              s.addText([{ text: tit, options: { bold: true, fontSize: 16, color: h.C.text2, breakLine: true } }, { text: txt, options: { fontSize: 13, color: h.C.text1 } }],
                { x: x + 0.9, y: y + 0.15, w: 2.5, h: 1.3, margin: 0, valign: 'top', isTextBox: true });
            };
            card(0.6, 1.8, 'campos', 'Obrigatórios', 'Paciente, solicitante e, nos setores de internação, o leito.', h.C.accent4);
            card(4.3, 1.8, 'ok', 'Alta', 'Não precisa informar destino.', h.C.accent1);
            card(0.6, 3.55, 'alerta', 'Óbito', 'O destino é sempre o necrotério.', h.C.accent1);
            card(4.3, 3.55, 'maca', 'Transferência interna', 'Leitos de origem e de destino são obrigatórios.', h.C.accent1);
            h.caixa(s, 'Isolamento e oxigênio: marque SIM sempre que o paciente precisar. Aparece em destaque para a Central e para o maqueiro.', 0.6, 5.35, 7.25, 0.95, h.C.accent3);
            h.tela(s, 'enf_obrig.jpg', 8.2, 1.75, 4.5, 2.53);
          },
          notas: 'Se faltar algo, o campo fica em vermelho e o chamado não é enviado. Reforce isolamento e oxigênio: o maqueiro precisa saber antes de chegar, para levar o material certo e se proteger.',
        },
      ],
    },
    {
      titulo: 'Acompanhar',
      slides: [
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'Acompanhando pelo status', 'Não precisa atualizar a página: o status muda sozinho');
            STATUS.forEach(([rot, cor, txtCor, desc], i) => {
              const y = 1.8 + i * 0.68;
              s.addShape(h.pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y, w: 2.75, h: 0.5, fill: { color: cor }, line: { color: cor }, rectRadius: 0.25, objectName: 'Status' });
              s.addText(rot, { x: 0.6, y, w: 2.75, h: 0.5, fontSize: 14, bold: true, color: txtCor, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
              s.addText(desc, { x: 3.55, y, w: 3.5, h: 0.5, fontSize: 14, color: h.C.text1, valign: 'middle', margin: 0, isTextBox: true });
            });
            h.tela(s, 'enf_status.jpg', 7.35, 1.75, 5.35, 3.01);
            h.caixa(s, 'Laranja (aguardando enfermagem) = o maqueiro está parado esperando: priorize a liberação do paciente', 7.35, 5.0, 5.35, 1.0, h.C.accent3);
          },
          notas: 'Passe pelas cores com calma. O laranja, aguardando enfermagem, é o ponto de atenção do setor: o maqueiro já chegou e está esperando. O vermelho, atrasado, aparece quando passa do tempo combinado, hoje 20 minutos.',
        },
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'Cancelando um chamado', 'Não precisa mais do transporte? Cancele para liberar o maqueiro');
            h.listaIcones(s, [
              { icone: 'cancelar', titulo: 'Cancelar chamado', texto: 'Botão no cartão do chamado em aberto.', cor: h.C.accent4 },
              { icone: 'campos', titulo: 'Motivo obrigatório', texto: 'Ex.: paciente não estava pronto, exame remarcado.' },
              { icone: 'registro', titulo: 'Nada é apagado', texto: 'Fica registrado como cancelado, com o motivo e o seu nome.' },
            ], 0.6, 1.85, 4.9, 1.35);
            h.tela(s, 'enf_cancelar.jpg', 5.75, 1.75, 6.95, 3.91);
          },
          notas: 'Cancelar é importante: um chamado esquecido em aberto prende um maqueiro e atrasa outro paciente. Os cancelamentos entram nos indicadores de ineficiência, por isso o motivo é obrigatório.',
        },
      ],
    },
    {
      titulo: 'Encerramento',
      slides: [
        {
          montar: (s, h) => {
            h.tituloSlide(s, 'Boas práticas', 'Quatro hábitos que fazem diferença no tempo do transporte');
            const itens = [
              ['relogio', 'Abra na hora', 'Peça o maqueiro assim que o exame ou a alta for confirmada.'],
              ['campos', 'Preencha completo', 'Leito, destino, paciente e solicitante evitam ligações de volta.'],
              ['alerta', 'Isolamento e oxigênio', 'Sempre que o paciente precisar, marque SIM.'],
              ['sair', 'Saia do sistema', 'O computador é compartilhado: clique em "Sair" ao fim do plantão.'],
            ];
            itens.forEach(([ic, t, d], i) => {
              const x = 0.6 + (i % 2) * 6.15, y = 1.85 + Math.floor(i / 2) * 2.25;
              s.addShape(h.pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 5.95, h: 2.0, fill: { color: h.C.background2 }, line: { color: h.C.background2 }, rectRadius: 0.12, objectName: 'Cartão' });
              h.bolinha(s, ic, x + 0.3, y + 0.35, 0.8);
              s.addText([{ text: t, options: { bold: true, fontSize: 20, color: h.C.text2, breakLine: true } }, { text: d, options: { fontSize: 15, color: h.C.text1 } }],
                { x: x + 1.35, y: y + 0.3, w: 4.4, h: 1.45, margin: 0, valign: 'top', isTextBox: true });
            });
          },
          notas: 'Feche com os quatro hábitos. Se houver tempo, mostre o vídeo de treinamento da Enfermagem no computador (cerca de 4 minutos).',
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
          notas: 'Abra para perguntas. Combine quem é o ponto de contato no setor para dúvidas do dia a dia.',
        },
      ],
    },
  ],
};
