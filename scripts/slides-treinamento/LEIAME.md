# Slides de treinamento (PowerPoint)

Gera `Treinamento_Solicitantes_Chamados_de_Maqueiros.pptx` e `Treinamento_Maqueiros_App.pptx`.
O conteúdo de cada slide (textos e anotações do apresentador) fica em `deck_solicitantes.js` e `deck_maqueiros.js`.

Os prints vêm das gravações dos vídeos (`scripts/video-treinamento`), salvos numa pasta `img/` ao lado do
`gerar.js`, junto com `logo-cssl.png` e `simbolo-128.png` (de `public/`).

```bash
npm install pptxgenjs react-icons react react-dom sharp
NODE_PATH=./node_modules node gerar.js <pasta da skill pptx>
```
