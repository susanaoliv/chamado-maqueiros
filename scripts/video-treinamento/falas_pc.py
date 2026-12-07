"""Gera as falas do vídeo (legenda + texto para a voz) e o áudio de cada uma com o Piper."""
import json, os, subprocess, sys, wave

PASTA = os.path.dirname(os.path.abspath(__file__))
MODELO = sys.argv[1]

# (id, legenda na tela, texto falado)
FALAS = [
    ('abertura1', 'Passo a passo do sistema de Chamados de Maqueiros no computador: Central de Telefonistas e Gestão NIR.',
     'Olá! Neste vídeo você vai ver, passo a passo, como usar o sistema de Chamados de Maqueiros no computador, na rotina da Central de Telefonistas e da Gestão NIR.'),
    ('abrir1', 'Abra o navegador (Chrome ou Edge) e acesse: chamado-maqueiros.vercel.app',
     'Abra o navegador, Chrome ou Edge, e acesse o endereço chamado traço maqueiros, ponto vercel, ponto app. Dica: salve o endereço nos favoritos.'),
    ('login1', 'Digite o USUÁRIO e a SENHA. A senha inicial é o usuário + @2026.',
     'Na tela de entrada, digite o seu usuário e a sua senha. A senha inicial é o nome do usuário, seguido de arroba, dois mil e vinte e seis.'),
    ('login2', 'Em "Seu nome", coloque o seu nome: ele fica registrado em tudo o que você fizer. Depois, clique em Entrar.',
     'No campo seu nome, coloque o seu nome. Ele fica registrado em tudo o que você fizer no sistema. Depois, clique em entrar.'),
    ('menu1', 'À esquerda fica o MENU. Cada perfil vê só as suas telas: a Central vê Central, Painel, Maqueiros e Registros. A Gestão NIR vê tudo.',
     'À esquerda fica o menu. Cada perfil vê só as suas telas. A Central vê central, painel, maqueiros e registros. A Gestão NIR vê todas as telas.'),
    ('central1', 'Esta é a CENTRAL. No topo, os números do dia: chamados, pendentes, em andamento, concluídos, atrasados e tempo médio.',
     'Esta é a tela central. No topo, ficam os números do dia: chamados, pendentes, em andamento, concluídos, atrasados e o tempo médio.'),
    ('central2', 'Abaixo, a FILA de chamados em aberto, do mais antigo para o mais novo. Use os filtros "Sem maqueiro" e "Atrasados".',
     'Logo abaixo, fica a fila de chamados em aberto, do mais antigo para o mais novo. Use os filtros sem maqueiro e atrasados para achar rápido o que precisa de atenção.'),
    ('novo1', 'Recebeu uma ligação? Clique em "+ NOVO CHAMADO". A hora de abertura é marcada pelo sistema.',
     'Recebeu uma ligação pedindo maqueiro? Clique em novo chamado. A hora de abertura é marcada automaticamente pelo sistema.'),
    ('novo2', 'Escolha o TIPO e o SETOR DE ORIGEM, e informe o LEITO.',
     'Escolha o tipo de chamado e o setor de origem, e informe o leito do paciente.'),
    ('novo3', 'Escolha o SETOR DE DESTINO e preencha o NOME DO PACIENTE (obrigatório) e quem está solicitando.',
     'Escolha o setor de destino e preencha o nome do paciente, que é obrigatório, e o nome de quem está solicitando.'),
    ('novo4', 'Confira recurso, prioridade, isolamento e oxigênio, e clique em "REGISTRAR CHAMADO".',
     'Confira o recurso, a prioridade, e os campos de isolamento e oxigênio. Depois, clique em registrar chamado.'),
    ('novo5', 'O chamado entra na fila com número. Os maqueiros com o app ligado já recebem a oferta no celular.',
     'O chamado entra na fila, com o seu número. Os maqueiros que estão com o aplicativo ligado já recebem a oferta no celular.'),
    ('acionar1', 'Se precisar direcionar você mesma, escolha o maqueiro no cartão e clique em "Informar maqueiro".',
     'Se precisar direcionar você mesma, escolha o maqueiro no cartão do chamado, e clique em informar maqueiro.'),
    ('acionar2', 'A lista mostra quem está LIVRE e quem está ocupado. Se o maqueiro aceitar pelo app, o nome aparece sozinho.',
     'A lista mostra quem está livre e quem está ocupado. E se o maqueiro aceitar pelo aplicativo, o nome dele aparece sozinho no cartão.'),
    ('status1', 'Acompanhe o andamento pelo STATUS: em atendimento, aguardando enfermagem, aguardando maca.',
     'Acompanhe o andamento pelo status: em atendimento, aguardando enfermagem ou aguardando maca. Você também pode mudar o status por aqui.'),
    ('encerrar1', 'Transporte feito? Clique em "ENCERRAR". O chamado vai para "Concluídos e cancelados hoje".',
     'Transporte feito? Clique em encerrar. O chamado sai da fila e vai para a lista de concluídos e cancelados de hoje.'),
    ('encerrar2', 'Se passou de 20 minutos, o sistema pede o MOTIVO DO ATRASO antes de encerrar.',
     'Se o chamado passou de vinte minutos, o sistema pede o motivo do atraso antes de encerrar.'),
    ('cancelar1', 'Não precisa mais? "Cancelar chamado", com justificativa. Nada é apagado: tudo fica registrado.',
     'Se o transporte não for mais necessário, use cancelar chamado, com a justificativa. Nada é apagado: tudo fica registrado.'),
    ('painel1', 'PAINEL: a visão para o telão da Central, com chamados e maqueiros em tempo real.',
     'O painel é a visão para o telão da Central, com os chamados e os maqueiros em tempo real.'),
    ('maq1', 'MAQUEIROS: quem está de plantão agora e a situação de cada um (livre, em atendimento, intervalo).',
     'Na tela maqueiros, você vê quem está de plantão agora, e a situação de cada um: livre, em atendimento ou em intervalo.'),
    ('maq2', 'Aqui você HABILITA quem veio por troca ou hora extra, marca INTERVALO e INDISPONÍVEL (com justificativa).',
     'Aqui você habilita quem veio por troca, cobertura ou hora extra, marca o intervalo, e marca o maqueiro como indisponível, com justificativa.'),
    ('reg1', 'REGISTROS: consulte os chamados por data, setor, status ou maqueiro, e exporte para Excel.',
     'Em registros, você consulta os chamados por data, setor, status ou maqueiro, e exporta para o Excel.'),
    ('reg2', 'Clique em um chamado para ver a LINHA DO TEMPO completa, com horários e quem fez cada etapa.',
     'Clique em um chamado para ver a linha do tempo completa, com os horários e quem fez cada etapa.'),
    ('dash1', 'DASHBOARD (Gestão NIR): indicadores do período, prazo, demanda por hora, equipe, atrasos, intervalos e app.',
     'No dashboard, a Gestão NIR acompanha os indicadores do período: prazo, demanda por hora, equipe, atrasos, intervalos e o uso do aplicativo.'),
    ('gestao1', 'Também da Gestão: CAPACIDADE x demanda, RELATÓRIOS (PDF e Excel), ESCALA mensal e HISTÓRICO de alterações.',
     'A gestão também tem as telas de capacidade e demanda, relatórios em PDF e Excel, a escala mensal dos maqueiros, e o histórico de todas as alterações.'),
    ('config1', 'CONFIGURAÇÕES: parâmetros, app dos maqueiros, setores, perfis e ACESSOS (criar login, senha padrão).',
     'Em configurações, ficam os parâmetros, o aplicativo dos maqueiros, os setores, os perfis e os acessos, onde se cria o login de cada pessoa.'),
    ('sair1', 'Embaixo do menu: "Minha senha" para trocar a senha e "Sair". Em computador compartilhado, sempre saia no fim do turno.',
     'Embaixo do menu, ficam minha senha, para trocar a sua senha, e sair. Em computador compartilhado, sempre saia no fim do turno.'),
    ('fim1', 'Chamado registrado na hora = maqueiro mais rápido e paciente no horário. Dúvidas? Fale com a Gestão NIR.',
     'Chamado registrado na hora é maqueiro mais rápido e paciente no horário. Ficou com dúvida? Fale com a Gestão NIR. Bom trabalho!'),
]

NOME = sys.argv[2] if len(sys.argv) > 2 else 'falas'
saida = os.path.join(PASTA, 'audio_' + NOME)
os.makedirs(saida, exist_ok=True)
resultado = {}
for fid, legenda, voz in FALAS:
    wav = os.path.join(saida, f'{fid}.wav')
    subprocess.run([sys.executable, '-m', 'piper', '-m', MODELO, '-f', wav, '--length-scale', '1.05', '--sentence-silence', '0.25'],
                   input=voz.encode(), check=True, capture_output=True)
    with wave.open(wav) as w:
        dur = w.getnframes() / w.getframerate()
    resultado[fid] = {'legenda': legenda, 'voz': voz, 'wav': wav, 'dur_ms': round(dur * 1000)}
    print(f'{fid:10s} {dur:5.1f}s')
json.dump(resultado, open(os.path.join(PASTA, NOME + '.json'), 'w'), ensure_ascii=False, indent=1)
print('total', round(sum(v['dur_ms'] for v in resultado.values()) / 1000, 1), 's')
