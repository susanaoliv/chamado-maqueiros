// Grava o passo a passo no computador (Central e Gestão NIR, dados fictícios), no ritmo da narração.
import { chromium } from '/home/user/chamado-maqueiros/node_modules/playwright-core/index.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const DIST = process.argv[2], OUT = process.argv[3], FALAS = JSON.parse(fs.readFileSync(process.argv[4], 'utf8'));
fs.mkdirSync(path.join(OUT, 'q'), { recursive: true });
const TIPOS = { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.html': 'text/html', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((req, res) => {
  let p = path.join(DIST, req.url.split('?')[0]);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) p = path.join(DIST, 'index.html');
  res.setHeader('content-type', TIPOS[path.extname(p)] || 'application/octet-stream');
  res.end(fs.readFileSync(p));
}).listen(4320);

// ---------------------------------------------------------------- dados simulados (tudo fictício)
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const exp = Math.floor(Date.now() / 1000) + 7200;
const uid = '55555555-5555-5555-5555-555555555555';
const jwt = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: uid, exp, role: 'authenticated' })}.x`;
const user = { id: uid, aud: 'authenticated', role: 'authenticated', email: 'nir@maqueiros.cssl', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
const setores = ['PS', 'Centro Cirúrgico', 'Tomografia', 'UTI 1', 'São José', 'Necrotério', 'Ressonância', 'Hemodinâmica', 'Santa Terezinha', 'UTI 2'].map((n, i) => ({
  id: 's' + i, nome: n, ativo: true, exige_leito: ['UTI 1', 'UTI 2', 'São José', 'Santa Terezinha'].includes(n), ordem: i, created_at: '',
}));
const setorNome = (id) => setores.find((s) => s.id === id)?.nome ?? null;
const MAQ = [
  { id: 'm1', nome: 'CARLOS ALBERTO SOUZA', setor: 'Hospital', escala: true },
  { id: 'm2', nome: 'JOÃO PEDRO LIMA', setor: 'Hospital', escala: true },
  { id: 'm3', nome: 'MARCOS VINÍCIUS ROCHA', setor: 'Hospital', escala: true },
  { id: 'm4', nome: 'PAULO HENRIQUE COSTA', setor: 'CC', escala: true },
  { id: 'm5', nome: 'RAFAEL MENDES DA SILVA', setor: 'Hospital', escala: false },
];
const maqNome = (id) => MAQ.find((m) => m.id === id)?.nome ?? null;
const agoraMs = () => Date.now();
const iso = (minAtras) => new Date(agoraMs() - minAtras * 60000).toISOString();
const dataLocal = (d) => new Date(d.getTime() - 3 * 3600e3).toISOString().slice(0, 10);
const hoje = dataLocal(new Date());
const ABERTOS = ['aguardando_maqueiro', 'maqueiro_acionado', 'em_atendimento', 'aguardando_enfermagem', 'aguardando_maca'];
let seq = 160;
function chamado(o) {
  const aberto = o.aberto_em ? new Date(o.aberto_em) : new Date();
  const c = {
    id: 'c' + seq, numero: `CH-2026-000${seq++}`, aberto_em: aberto.toISOString(), tipo: 'Exame', setor_origem_id: 's4', setor_destino_id: 's2',
    leito_origem: '12', leito_destino: null, destino_outro: null, origem_chamado: 'Telefone/central', recurso: 'Maca', precisa_isolamento: false,
    precisa_oxigenio: false, observacao: null, prioridade: 'Rotina', status: 'aguardando_maqueiro', maqueiro_id: null, maqueiro_informado_em: null,
    inicio_atendimento_em: null, encerrado_em: null, motivo_atraso: null, motivo_atraso_texto: null, cancelado_em: null, cancelado_motivo: null,
    cancelado_por: null, criado_por: 'Ana Paula (nir)', encerrado_por: null, created_at: '', paciente: 'Paciente', solicitante: 'Enf. Ana',
    min_acionamento: null, min_acionamento_atendimento: null, min_total: null, sla_minutos: 20, atrasado: false, grupo_motivo_atraso: null,
    despacho_reiniciado_em: null, despacho_esgotado_em: null, ...o,
  };
  return metricas(c);
}
function metricas(c) {
  const a = new Date(c.aberto_em);
  const local = new Date(a.getTime() - 3 * 3600e3);
  c.data_local = local.toISOString().slice(0, 10); c.hora = local.getUTCHours(); c.dia_semana = local.getUTCDay();
  c.turno = c.hora >= 7 && c.hora < 19 ? 'Diurno' : 'Noturno';
  c.setor_origem_nome = setorNome(c.setor_origem_id); c.setor_destino_nome = setorNome(c.setor_destino_id); c.maqueiro_nome = maqNome(c.maqueiro_id);
  const min = (x) => (x ? Math.round((new Date(x) - a) / 6000) / 10 : null);
  c.min_acionamento = min(c.maqueiro_informado_em); c.min_total = min(c.encerrado_em);
  const fim = c.encerrado_em ? new Date(c.encerrado_em) : c.cancelado_em ? null : new Date();
  c.atrasado = !!fim && c.status !== 'cancelado' && (fim - a) / 60000 > 20;
  return c;
}
// histórico da semana (para Dashboard, Registros e Relatórios)
const historico = [];
const tipos = ['Exame', 'Exame', 'Exame', 'Alta', 'Transferência interna', 'Admissão', 'Centro Cirúrgico'];
let r = 7;
const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
for (let d = 7; d >= 1; d--) {
  const n = 9 + Math.floor(rnd() * 8);
  for (let k = 0; k < n; k++) {
    const h = [7, 8, 9, 9, 10, 10, 11, 13, 14, 15, 16, 17, 19, 21][Math.floor(rnd() * 14)];
    const base = new Date(); base.setUTCDate(base.getUTCDate() - d); base.setUTCHours(h + 3, Math.floor(rnd() * 60), 0, 0);
    const acion = 1.5 + rnd() * 4, total = 8 + rnd() * 14 + (rnd() < 0.12 ? 8 : 0), m = MAQ[Math.floor(rnd() * 4)];
    const cancel = rnd() < 0.06;
    historico.push(chamado({ aberto_em: base.toISOString(), tipo: tipos[Math.floor(rnd() * tipos.length)], setor_origem_id: ['s0', 's3', 's4', 's8', 's9'][Math.floor(rnd() * 5)],
      setor_destino_id: ['s2', 's6', 's1', 's7'][Math.floor(rnd() * 4)], prioridade: rnd() < 0.15 ? 'Urgente' : rnd() < 0.4 ? 'Prioritário' : 'Rotina',
      origem_chamado: rnd() < 0.6 ? 'Telefone/central' : 'Setor (enfermagem)', paciente: 'Paciente fictício',
      ...(cancel ? { status: 'cancelado', cancelado_em: new Date(base.getTime() + 8 * 60000).toISOString(), cancelado_motivo: 'Exame remarcado', cancelado_por: 'Central' }
        : { status: 'concluido', maqueiro_id: m.id, maqueiro_informado_em: new Date(base.getTime() + acion * 60000).toISOString(),
            inicio_atendimento_em: new Date(base.getTime() + (acion + 2) * 60000).toISOString(), encerrado_em: new Date(base.getTime() + total * 60000).toISOString(),
            motivo_atraso: total > 20 ? 'Aguardando enfermagem' : null, grupo_motivo_atraso: total > 20 ? 'Enfermagem' : null }) }));
  }
}
// hoje
const hojeLista = [
  chamado({ aberto_em: iso(95), tipo: 'Alta', setor_origem_id: 's8', setor_destino_id: null, leito_origem: '204', paciente: 'Maria Souza', status: 'concluido', maqueiro_id: 'm2',
    maqueiro_informado_em: iso(92), inicio_atendimento_em: iso(88), encerrado_em: iso(80), recurso: 'Cadeira de rodas' }),
  chamado({ aberto_em: iso(70), tipo: 'Exame', setor_origem_id: 's0', leito_origem: null, setor_destino_id: 's6', paciente: 'Antônio Lima', status: 'concluido', maqueiro_id: 'm1',
    maqueiro_informado_em: iso(66), inicio_atendimento_em: iso(60), encerrado_em: iso(52) }),
  chamado({ aberto_em: iso(18), tipo: 'Transferência interna', setor_origem_id: 's3', leito_origem: '04', setor_destino_id: 's4', leito_destino: '15', paciente: 'José Ferreira',
    status: 'em_atendimento', maqueiro_id: 'm3', maqueiro_informado_em: iso(15), inicio_atendimento_em: iso(9), precisa_isolamento: true, observacao: 'Precaução de contato' }),
  chamado({ aberto_em: iso(6), tipo: 'Exame', setor_origem_id: 's9', leito_origem: '07', setor_destino_id: 's2', paciente: 'Francisca Alves', prioridade: 'Prioritário', origem_chamado: 'Setor (enfermagem)' }),
];
let chamados = [...historico, ...hojeLista];
let novo = null;
const emIntervalo = new Set();
function painel() {
  return MAQ.map((m) => {
    const ativos = chamados.filter((c) => c.maqueiro_id === m.id && ABERTOS.includes(c.status));
    const sit = !m.escala ? 'fora_escala' : emIntervalo.has(m.id) ? 'intervalo' : ativos[0]?.status ?? 'disponivel';
    return { maqueiro_id: m.id, nome: m.nome, matricula: null, turno: 'Diurno', setor_atuacao: m.setor, horario_inicio: '07:00:00', horario_fim: '19:00:00',
      em_plantao: m.escala, turno_inicio: m.escala ? iso(300) : null, turno_fim: m.escala ? new Date(agoraMs() + 4 * 3600e3).toISOString() : null,
      fonte: m.escala ? 'escala' : null, tipo_escala: m.escala ? 'D' : null, habilitacao_id: null, em_intervalo: emIntervalo.has(m.id),
      indisponibilidade_id: null, indisponibilidade_tipo: null, indisponibilidade_justificativa: null, situacao: sit, chamados_ativos: ativos.length,
      chamado_atual_numero: ativos[0]?.numero ?? null, chamado_atual_status: ativos[0]?.status ?? null,
      disponivel_para_acionar: m.escala && !emIntervalo.has(m.id), escala_mes_cadastrada: true,
      intervalo_inicio: emIntervalo.has(m.id) ? iso(1) : null, intervalos_hoje: m.id === 'm2' ? 1 : 0, intervalo_min_hoje: m.id === 'm2' ? 15 : 0 };
  });
}
function filtroData(lista, u) {
  let out = lista;
  for (const v of u.searchParams.getAll('aberto_em')) {
    const [op, val] = [v.slice(0, v.indexOf('.')), v.slice(v.indexOf('.') + 1)];
    const t = new Date(decodeURIComponent(val)).getTime();
    if (op === 'gte') out = out.filter((c) => new Date(c.aberto_em).getTime() >= t);
    if (op === 'lt') out = out.filter((c) => new Date(c.aberto_em).getTime() < t);
  }
  return out;
}
function eventos(c) {
  const ev = [{ em: c.aberto_em, acao: 'criacao', campo: 'numero', valor_antigo: null, valor_novo: c.numero, usuario: c.criado_por }];
  if (c.maqueiro_informado_em) ev.push({ em: c.maqueiro_informado_em, acao: 'acionamento', campo: 'status', valor_antigo: 'aguardando_maqueiro', valor_novo: 'maqueiro_acionado', usuario: 'Ana Paula (nir)' });
  if (c.inicio_atendimento_em) ev.push({ em: c.inicio_atendimento_em, acao: 'mudanca_status', campo: 'status', valor_antigo: 'maqueiro_acionado', valor_novo: 'em_atendimento', usuario: c.maqueiro_nome });
  if (c.encerrado_em) ev.push({ em: c.encerrado_em, acao: 'encerramento', campo: 'status', valor_antigo: 'em_atendimento', valor_novo: 'concluido', usuario: 'Ana Paula (nir)' });
  return ev.map((e, i) => ({ id: i + 1, chamado_id: c.id, entidade: 'chamado', entidade_id: c.id, justificativa: null, chamado_numero: c.numero, ...e }));
}

async function rotas(page) {
  await page.route('http://localhost:9999/**', async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    const json = (b) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(b) });
    const single = (req.headers()['accept'] || '').includes('vnd.pgrst.object');
    const a = (() => { try { return JSON.parse(req.postData() || '{}'); } catch { return {}; } })();
    const p = u.pathname;
    if (p.startsWith('/auth/v1/token')) return json({ access_token: jwt, token_type: 'bearer', expires_in: 7200, expires_at: exp, refresh_token: 'r', user });
    if (p.startsWith('/auth/v1/user')) return json(user);
    if (p === '/rest/v1/perfis') {
      const eu = { id: uid, usuario: 'nir', papel: 'gestao', setor_id: null, maqueiro_id: null, nome: 'Gestão NIR', ativo: true, aprovado_em: 'x', perfil_acesso_id: null, created_at: '' };
      return json(single ? eu : u.searchParams.get('id') ? [eu] : [eu]);
    }
    if (p === '/functions/v1/admin-usuarios') {
      const lin = (usuario, papel, nome, setor_id = null, maqueiro_id = null) => ({ id: usuario, usuario, papel, nome, setor_id, maqueiro_id, perfil_acesso_id: null, ativo: true, aprovado_em: 'x', created_at: '' });
      return json({ perfis: [lin('nir', 'gestao', 'Gestão NIR'), lin('central', 'telefonista', 'Central'), lin('uti1', 'setor', 'UTI 1', 's3'), lin('saojose', 'setor', 'São José', 's4'),
        lin('ps', 'setor', 'PS', 's0'), lin('carlos', 'maqueiro', 'Carlos', null, 'm1'), lin('joao', 'maqueiro', 'João', null, 'm2')] });
    }
    if (p === '/rest/v1/setores') return json(single ? setores[0] : setores);
    if (p === '/rest/v1/configuracoes') return json([{ chave: 'sla_minutos', valor: 20 }, { chave: 'meta_acionamento_minutos', valor: 5 }, { chave: 'despacho_automatico', valor: true },
      { chave: 'oferta_timeout_s', valor: 90 }, { chave: 'hospital_lat', valor: -5.8013 }, { chave: 'hospital_lng', valor: -35.2105 }, { chave: 'hospital_raio_m', valor: 300 }, { chave: 'feriados', valor: [] }]);
    if (p === '/rest/v1/rpc/agora_servidor') return json(new Date().toISOString());
    if (p === '/rest/v1/rpc/painel_maqueiros') return json(painel());
    if (p === '/rest/v1/maqueiros') return json(MAQ.map((m) => ({ id: m.id, nome: m.nome, matricula: null, turno: 'Diurno', horario_inicio: '07:00:00', horario_fim: '19:00:00', setor_atuacao: m.setor, ativo: true, em_intervalo: emIntervalo.has(m.id), created_at: '' })));
    if (p === '/rest/v1/vw_chamados_metricas') return json(filtroData(chamados.map(metricas), u));
    if (p === '/rest/v1/vw_historico') {
      const id = (u.searchParams.get('chamado_id') || '').replace('eq.', '');
      const lista = id ? eventos(chamados.find((c) => c.id === id)) : hojeLista.flatMap(eventos);
      return json(lista);
    }
    if (p === '/rest/v1/vw_intervalos') return json([{ id: 'i1', maqueiro_id: 'm2', maqueiro_nome: 'JOÃO PEDRO LIMA', inicio: iso(200), fim: iso(185), criado_por: 'Central', encerrado_por: 'Central', data_local: hoje, hora: 12, em_andamento: false, minutos: 15 }]);
    if (p === '/rest/v1/rpc/capacidade_dia') return json(Array.from({ length: 24 }, (_, h) => ({ hora: h, inicio: '', capacidade_calculada: h >= 7 && h < 19 ? 4 : 2, capacidade_manual: null,
      capacidade: h >= 7 && h < 19 ? 4 : 2, chamados_abertos: [0, 0, 0, 0, 0, 0, 0, 2, 3, 5, 4, 3, 2, 2, 3, 4, 3, 2, 1, 2, 1, 1, 0, 0][h], demanda_pico: [0, 0, 0, 0, 0, 0, 0, 2, 3, 5, 4, 3, 2, 2, 3, 4, 3, 2, 1, 2, 1, 1, 0, 0][h], deficit: h === 9 })));
    if (p === '/rest/v1/rpc/abrir_chamado') {
      novo = chamado({ tipo: a.p_tipo, setor_origem_id: a.p_setor_origem_id, leito_origem: a.p_leito_origem, setor_destino_id: a.p_setor_destino_id, leito_destino: a.p_leito_destino,
        paciente: a.p_paciente, solicitante: a.p_solicitante, recurso: a.p_recurso, prioridade: a.p_prioridade, precisa_isolamento: a.p_precisa_isolamento,
        precisa_oxigenio: a.p_precisa_oxigenio, observacao: a.p_observacao });
      chamados = [...chamados, novo];
      return json(novo);
    }
    const achar = () => chamados.find((c) => c.id === a.p_chamado_id);
    if (p === '/rest/v1/rpc/acionar_maqueiro') { const c = achar(); Object.assign(c, { maqueiro_id: a.p_maqueiro_id, maqueiro_informado_em: new Date().toISOString(), status: 'maqueiro_acionado' }); return json(metricas(c)); }
    if (p === '/rest/v1/rpc/mudar_status') { const c = achar(); Object.assign(c, { status: a.p_status, inicio_atendimento_em: c.inicio_atendimento_em ?? new Date().toISOString() }); return json(metricas(c)); }
    if (p === '/rest/v1/rpc/encerrar_chamado') { const c = achar(); Object.assign(c, { status: 'concluido', encerrado_em: new Date().toISOString() }); return json(metricas(c)); }
    if (p === '/rest/v1/rpc/cancelar_chamado') { const c = achar(); Object.assign(c, { status: 'cancelado', cancelado_em: new Date().toISOString(), cancelado_motivo: a.p_justificativa, cancelado_por: 'Ana Paula (nir)' }); return json(metricas(c)); }
    return json([]);
  });
}

// Conexão em tempo real simulada (o status muda sozinho, como no sistema real)
const WS_FAKE = `
(() => {
  const Original = window.WebSocket;
  class FakeWS {
    constructor(url) {
      if (!String(url).includes('localhost:9999')) return new Original(url);
      this.url = url; this.readyState = 0; this.binaryType = 'arraybuffer'; window.__ws = this;
      setTimeout(() => { this.readyState = 1; this.onopen && this.onopen({}); }, 50);
    }
    send(raw) {
      if (typeof raw !== 'string') return;
      const [jr, ref, topic, event, payload] = JSON.parse(raw);
      if (event === 'phx_join') {
        const pcs = ((payload.config && payload.config.postgres_changes) || []).map((b, i) => ({ ...b, id: i + 1 }));
        this.topic = topic; this.pcs = pcs;
        this._msg([jr, ref, topic, 'phx_reply', { status: 'ok', response: { postgres_changes: pcs } }]);
      } else {
        this._msg([jr, ref, topic, 'phx_reply', { status: 'ok', response: {} }]);
      }
    }
    _msg(a) { setTimeout(() => this.onmessage && this.onmessage({ data: JSON.stringify(a) }), 20); }
    close() { this.readyState = 3; this.onclose && this.onclose({ code: 1000 }); }
    addEventListener(t, f) { this['on' + t] = f; }
    removeEventListener() {}
  }
  FakeWS.CONNECTING = 0; FakeWS.OPEN = 1; FakeWS.CLOSING = 2; FakeWS.CLOSED = 3;
  window.WebSocket = FakeWS;
  window.__mudou = (table = 'chamados') => {
    const w = window.__ws; if (!w || !w.pcs) return false;
    const ids = w.pcs.filter((p) => p.table === table).map((p) => p.id);
    w._msg([null, null, w.topic, 'postgres_changes', { ids, data: { schema: 'public', table, type: 'UPDATE', commit_timestamp: new Date().toISOString(), columns: [], record: {}, old_record: {} } }]);
    return true;
  };
})();
`;

// ---------------------------------------------------------------- linha do tempo
const t0 = { v: 0 };
const linhas = [];
const agora = () => Date.now() - t0.v;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let cenaAtual = '';
const cena = (titulo) => { cenaAtual = titulo; };
// Cada fala dura o tempo do áudio (+ respiro), ou mais se a ação na tela demorar.
async function fala(id, acao, msMin = 0) {
  const f = FALAS[id];
  if (!f) throw new Error('fala não encontrada: ' + id);
  const ini = agora();
  if (acao) await acao();
  const alvo = Math.max(f.dur_ms + 700, msMin);
  const restante = alvo - (agora() - ini);
  if (restante > 0) await espera(restante);
  linhas.push({ id, ini, fim: agora(), cena: cenaAtual, texto: f.legenda, wav: f.wav });
}

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1.5, colorScheme: 'light', locale: 'pt-BR', timezoneId: 'America/Fortaleza' });
await ctx.addInitScript(WS_FAKE);
const page = await ctx.newPage();
await rotas(page);
const quadros = [];
const cdp = await ctx.newCDPSession(page);
cdp.on('Page.screencastFrame', async ({ data, sessionId }) => {
  const arq = path.join(OUT, 'q', `f${String(quadros.length).padStart(5, '0')}.jpg`);
  fs.writeFileSync(arq, Buffer.from(data, 'base64'));
  quadros.push({ t: agora(), arq });
  try { await cdp.send('Page.screencastFrameAck', { sessionId }); } catch {}
});
await page.goto('http://localhost:4320/login');
await page.waitForTimeout(1200);
t0.v = Date.now();
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: 2049, maxHeight: 1152, everyNthFrame: 1 });
const digitar = async (loc, txt) => { await loc.click(); await loc.pressSequentially(txt, { delay: 70 }); };
const tocar = async (loc) => { await loc.scrollIntoViewIfNeeded(); await loc.hover(); await espera(300); await loc.click(); };
const menu = (nome) => tocar(page.locator('aside').getByRole('link', { name: nome, exact: true }));
const topo = () => page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
const rolar = (y) => page.evaluate((y) => window.scrollBy({ top: y, behavior: 'smooth' }), y);

cena('Chamados de Maqueiros · no computador');
await fala('abertura1');
cena('1. Abrir o sistema');
await fala('abrir1');
cena('2. Entrar');
await fala('login1', async () => {
  await espera(1500);
  await digitar(page.getByLabel('Usuário'), 'nir');
  await digitar(page.getByLabel('Senha'), 'nir@2026');
});
await fala('login2', async () => {
  await digitar(page.getByLabel(/Seu nome/), 'Ana Paula');
  await espera(2500);
  await tocar(page.getByRole('button', { name: 'Entrar' }));
  await espera(1500);
});
cena('3. Menu e tela Central');
await fala('menu1', async () => { for (const n of ['Central', 'Painel', 'Maqueiros', 'Registros']) { await page.locator('aside').getByRole('link', { name: n, exact: true }).hover(); await espera(700); } });
await fala('central1');
await fala('central2', async () => { await espera(2500); await rolar(330); await espera(2500); await tocar(page.getByRole('button', { name: /Sem maqueiro/ })); await espera(2000); await tocar(page.getByRole('button', { name: 'Todos', exact: true })); });
await topo();

cena('4. Abrir um chamado');
await fala('novo1', async () => { await espera(2000); await tocar(page.getByTestId('novo-chamado')); });
await fala('novo2', async () => {
  await page.getByLabel('Tipo de chamado').selectOption('Exame');
  await espera(800);
  await page.getByLabel('Setor de origem (solicitante)').selectOption({ label: 'Santa Terezinha' });
  await espera(600);
  await digitar(page.getByLabel(/leito de origem/i), '210');
});
await fala('novo3', async () => {
  await page.getByLabel('Setor de destino').selectOption({ label: 'Ressonância' });
  await espera(500);
  await digitar(page.getByLabel(/paciente/i), 'Raimundo Nonato');
  await digitar(page.getByLabel(/quem está solicitando/i), 'Enf. Cláudia');
});
await fala('novo4', async () => {
  await page.getByLabel('Prioridade').selectOption('Prioritário');
  await espera(1000);
  await page.locator('dialog .overflow-y-auto').evaluate((d) => d.scrollTo({ top: 9999, behavior: 'smooth' }));
  await espera(2000);
  await tocar(page.getByRole('button', { name: /registrar chamado/i }));
  await espera(1000);
});
await fala('novo5', async () => { await rolar(330); });

cena('5. Informar o maqueiro');
const linhaMaq = (n) => page.getByLabel(`Maqueiro para ${n}`).locator('xpath=..');
const linhaStatus = (n) => page.getByLabel(`Status de ${n}`).locator('xpath=..');
await fala('acionar1', async () => {
  await page.getByLabel(`Maqueiro para ${novo.numero}`).scrollIntoViewIfNeeded();
  await espera(2000);
  await page.getByLabel(`Maqueiro para ${novo.numero}`).selectOption('m1');
  await espera(1500);
  await tocar(linhaMaq(novo.numero).getByRole('button', { name: 'Informar maqueiro' }));
  await espera(800);
});
await fala('acionar2');
cena('6. Status e encerramento');
await fala('status1', async () => { await espera(3000); await page.getByLabel(`Status de ${novo.numero}`).selectOption('em_atendimento'); await espera(800); });
await fala('encerrar1', async () => { await espera(2500); await tocar(linhaStatus(novo.numero).getByRole('button', { name: 'ENCERRAR' })); await espera(1200); await rolar(500); });
await fala('encerrar2');
await topo();
await espera(500);
await fala('cancelar1', async () => {
  const n = hojeLista[3].numero;
  await page.getByLabel(`Status de ${n}`).scrollIntoViewIfNeeded();
  await espera(800);
  await tocar(linhaStatus(n).getByRole('button', { name: 'Cancelar chamado' }));
  await espera(800);
  await digitar(page.getByLabel(/Justificativa/i), 'Paciente em procedimento');
  await espera(1500);
  await page.getByRole('button', { name: 'Voltar' }).click();
});
await topo();

cena('7. Painel e Maqueiros');
await fala('painel1', async () => { await menu('Painel'); await espera(1500); });
await fala('maq1', async () => { await menu('Maqueiros'); await espera(1500); });
await fala('maq2', async () => {
  await espera(2500);
  await tocar(page.getByRole('button', { name: 'Habilitar' }).first());
  await espera(3500);
  await page.keyboard.press('Escape');
});
cena('8. Registros');
await fala('reg1', async () => { await menu('Registros'); await espera(1200); });
await fala('reg2', async () => {
  await espera(1500);
  await tocar(page.locator('tbody tr', { hasText: hojeLista[1].numero }));
  await espera(4000);
  await page.keyboard.press('Escape');
});
cena('9. Gestão NIR');
await fala('dash1', async () => {
  await menu('Dashboard');
  await espera(3500);
  await tocar(page.getByRole('tab', { name: 'Demanda' }));
  await espera(3000);
  await tocar(page.getByRole('tab', { name: 'Equipe' }));
});
await fala('gestao1', async () => {
  for (const n of ['Capacidade', 'Relatórios', 'Escala', 'Histórico']) { await menu(n); await espera(1900); }
});
await fala('config1', async () => {
  await menu('Configurações');
  await espera(2500);
  await tocar(page.getByRole('tab', { name: 'Acessos' }));
  await espera(1000);
});
cena('10. Minha senha e Sair');
await fala('sair1', async () => {
  await page.locator('aside').evaluate((e) => e.scrollTo(0, e.scrollHeight));
  await espera(1000);
  await page.locator('aside').getByRole('button', { name: 'Minha senha' }).hover();
  await espera(2500);
  await page.locator('aside').getByRole('button', { name: 'Sair' }).hover();
});
cena('Chamados de Maqueiros · no computador');
await fala('fim1', async () => { await menu('Central'); });
await espera(800);

await cdp.send('Page.stopScreencast');
const fimTotal = agora();
await ctx.close();
await browser.close();
srv.close();
fs.writeFileSync(path.join(OUT, 'linhas.json'), JSON.stringify({ fimTotal, quadros, linhas }, null, 2));
console.log('quadros', quadros.length, 'falas', linhas.length, 'duração', (fimTotal / 1000).toFixed(1) + 's');
