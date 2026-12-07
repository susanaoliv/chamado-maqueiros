// Gera as apresentações de treinamento (Solicitantes e Maqueiros) da Casa de Saúde São Lucas.
const path = require('path');
const pptxgen = require('pptxgenjs');
const React = require('react');
const ReactDOMServer = require('react-dom/server');
const sharp = require('sharp');
const md = require('react-icons/md');
const { applyTheme } = require(process.argv[2] + '/scripts/apply_theme.js');

const IMG = path.join(__dirname, 'img');
const img = (n) => path.join(IMG, n);

const THEME = {
  name: 'Casa de Saude Sao Lucas',
  headFontFace: 'Calibri',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '1F2937', lt1: 'FFFFFF', dk2: '003234', lt2: 'EAF6F5',
    accent1: '007070', accent2: '0B8781', accent3: 'EA580C', accent4: 'DC2626', accent5: '16A34A', accent6: '7C3AED',
    hlink: '007070', folHlink: '005A5C',
  },
};
const HEX = THEME.colors;

async function icone(Comp, cor = 'FFFFFF') {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: '#' + cor, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}

async function construir(cfg) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5
  pres.title = cfg.titulo;
  pres.author = 'Gestão NIR · Casa de Saúde São Lucas';
  pres.company = 'Casa de Saúde São Lucas';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  // ---------------------------------------------------------------- layouts
  pres.defineSlideMaster({
    title: 'CAPA',
    background: { color: C.text2 },
    objects: [
      { image: { path: img('simbolo-128.png'), x: 8.6, y: 1.2, w: 5.6, h: 5.6, transparency: 88 } },
      { rect: { x: 0.7, y: 0.7, w: 3.9, h: 1.25, fill: { color: C.background1 }, line: { color: C.background1 } } },
      { image: { path: img('logo-cssl.png'), x: 0.95, y: 0.86, w: 3.4, h: 0.945 } },
    ],
    placeholders: [],
  });
  pres.defineSlideMaster({
    title: 'CONTEUDO',
    background: { color: C.background1 },
    margin: [0.5, 0.6, 0.7, 0.6],
    objects: [
      { image: { path: img('simbolo-128.png'), x: 0.6, y: 7.02, w: 0.3, h: 0.3 } },
      { text: { text: cfg.rodape, options: { x: 0.98, y: 6.98, w: 8, h: 0.38, fontSize: 10, color: C.accent1, margin: 0, valign: 'middle', isTextBox: true } } },
    ],
    slideNumber: { x: 12.2, y: 6.98, w: 0.6, h: 0.38, fontSize: 10, color: C.accent1, align: 'right' },
    placeholders: [],
  });
  pres.defineSlideMaster({ title: 'ESCURO', background: { color: C.text2 }, objects: [
    { image: { path: img('simbolo-128.png'), x: 9.2, y: 0.9, w: 5, h: 5, transparency: 88 } },
  ], placeholders: [] });

  // placeholders por posição fixa (mantém título sempre no mesmo lugar)
  const tituloSlide = (s, t, sub) => {
    s.addText(t, { x: 0.6, y: 0.4, w: 12.1, h: 0.75, fontSize: 32, bold: true, color: C.text2, margin: 0, isTextBox: true, objectName: 'Título' });
    if (sub) s.addText(sub, { x: 0.6, y: 1.12, w: 12.1, h: 0.45, fontSize: 16, color: C.accent1, margin: 0, isTextBox: true, objectName: 'Subtítulo' });
  };
  const sombra = () => ({ type: 'outer', color: '000000', opacity: 0.22, blur: 8, offset: 3, angle: 90 });
  const tela = (s, arq, x, y, w, h) => {
    s.addShape(pres.shapes.RECTANGLE, { x: x - 0.04, y: y - 0.04, w: w + 0.08, h: h + 0.08, fill: { color: C.background2 }, line: { color: 'CBD5E1', width: 0.75 }, shadow: sombra(), objectName: 'Moldura' });
    s.addImage({ path: img(arq), x, y, w, h, altText: 'Tela do sistema (dados fictícios)', objectName: 'Print' });
  };
  const celular = (s, arq, x, y, h) => {
    const w = h * 390 / 844;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x - 0.12, y: y - 0.12, w: w + 0.24, h: h + 0.24, fill: { color: '111827' }, rectRadius: 0.22, line: { color: '111827' }, shadow: sombra(), objectName: 'Celular' });
    s.addImage({ path: img(arq), x, y, w, h, altText: 'Tela do app no celular (dados fictícios)', objectName: 'Print' });
    return w;
  };
  const ICONES = {};
  for (const [k, v] of Object.entries(cfg.icones)) ICONES[k] = await icone(md[v]);
  const bolinha = (s, nome, x, y, d = 0.62, cor = C.accent1) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: cor }, line: { color: cor }, objectName: 'Ícone fundo' });
    s.addImage({ data: ICONES[nome], x: x + d * 0.2, y: y + d * 0.2, w: d * 0.6, h: d * 0.6, altText: nome, objectName: 'Ícone' });
  };
  // lista com ícones: [{icone, titulo, texto}]
  const listaIcones = (s, itens, x, y, w, passo = 1.0) => {
    itens.forEach((it, i) => {
      const yy = y + i * passo;
      bolinha(s, it.icone, x, yy, 0.62, it.cor ?? C.accent1);
      s.addText([
        { text: it.titulo, options: { bold: true, fontSize: 17, color: C.text2, breakLine: true } },
        { text: it.texto, options: { fontSize: 14, color: C.text1 } },
      ], { x: x + 0.82, y: yy - 0.06, w: w - 0.82, h: passo - 0.08, valign: 'top', margin: 0, paraSpaceAfter: 2, isTextBox: true });
    });
  };
  const passos = (s, itens, y) => {
    const n = itens.length, larg = 12.1, gap = 0.3, w = (larg - gap * (n - 1)) / n;
    itens.forEach((it, i) => {
      const x = 0.6 + i * (w + gap);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 2.9, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.12, objectName: 'Cartão' });
      bolinha(s, it.icone, x + (w - 0.8) / 2, y + 0.3, 0.8, it.cor ?? C.accent1);
      s.addText(`${i + 1}. ${it.titulo}`, { x: x + 0.15, y: y + 1.2, w: w - 0.3, h: 0.55, fontSize: 17, bold: true, color: C.text2, align: 'center', margin: 0, isTextBox: true });
      s.addText(it.texto, { x: x + 0.2, y: y + 1.75, w: w - 0.4, h: 1.05, fontSize: 13, color: C.text1, align: 'center', valign: 'top', margin: 0, isTextBox: true });
      if (i < n - 1) s.addText('›', { x: x + w - 0.02, y: y + 0.95, w: gap + 0.04, h: 0.6, fontSize: 30, bold: true, color: C.accent1, align: 'center', margin: 0, isTextBox: true });
    });
  };
  const caixa = (s, texto, x, y, w, h, cor = C.accent3) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: cor }, line: { color: cor }, rectRadius: 0.1, objectName: 'Destaque' });
    s.addText(texto, { x: x + 0.2, y, w: w - 0.4, h, fontSize: 15, bold: true, color: C.background1, valign: 'middle', margin: 0, isTextBox: true });
  };

  // ---------------------------------------------------------------- slides
  for (const sec of cfg.secoes) {
    pres.addSection({ title: sec.titulo });
    for (const sl of sec.slides) {
      const s = pres.addSlide({ masterName: sl.layout ?? 'CONTEUDO', sectionTitle: sec.titulo });
      await sl.montar(s, { tituloSlide, tela, celular, listaIcones, passos, caixa, bolinha, C, pres });
      if (sl.notas) s.addNotes(sl.notas);
    }
  }
  const arquivo = path.join(__dirname, cfg.arquivo);
  await pres.writeFile({ fileName: arquivo });
  await applyTheme(arquivo, THEME);
  console.log('gerado', arquivo);
}

module.exports = { construir, HEX };
if (require.main === module) {
  (async () => {
    for (const f of ['deck_solicitantes.js', 'deck_maqueiros.js']) await construir(require(path.join(__dirname, f)));
  })().catch((e) => { console.error(e); process.exit(1); });
}
