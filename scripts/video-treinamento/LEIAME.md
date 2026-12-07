# Vídeos de treinamento (Enfermagem e app do maqueiro)

Gera o vídeo vertical (1080x1920) com o sistema em uso, legendas e narração em português.
Usa dados fictícios: o Supabase é simulado, nada toca o banco real.

Pré-requisitos: `npm ci`, ffmpeg, Chromium do Playwright e a voz Piper pt-BR:

```bash
pip install piper-tts
# voz (63 MB), do Hugging Face: rhasspy/piper-voices, pasta pt/pt_BR/faber/medium
#   pt_BR-faber-medium.onnx e pt_BR-faber-medium.onnx.json
```

Passos (rodar de uma pasta de trabalho fora do repositório):

```bash
VITE_SUPABASE_URL=http://localhost:9999 VITE_SUPABASE_ANON_KEY=x npx vite build --outDir ./dist   # na raiz do projeto
python3 falas.py pt_BR-faber-medium.onnx        # gera audio/*.wav e falas.json
node gravar.mjs ./dist ./out ./falas.json        # grava a tela no ritmo da narração
python3 montar.py ./out ../public/logo-cssl.png treinamento_enfermagem.mp4
```

O roteiro escrito está em `docs/ROTEIRO_VIDEO_ENFERMAGEM.md`. Para mudar uma fala, edite `FALAS` em
`falas.py` (legenda e texto falado) e rode os três passos de novo.

## App do maqueiro

Mesmos passos, com os arquivos do maqueiro (maqueiro fictício "Carlos Alberto Souza"):

```bash
python3 falas_maqueiro.py pt_BR-faber-medium.onnx falas_maqueiro   # gera audio_falas_maqueiro/*.wav e falas_maqueiro.json
node gravar_maqueiro.mjs ./dist ./out_maq ./falas_maqueiro.json
python3 montar.py ./out_maq ../public/logo-cssl.png treinamento_maqueiro.mp4
```

## Sistema no computador (Central e Gestão NIR)

Vídeo deitado (1920x1080), com barra de navegador e o endereço do sistema:

```bash
python3 falas_pc.py pt_BR-faber-medium.onnx falas_pc   # gera audio_falas_pc/*.wav e falas_pc.json
node gravar_pc.mjs ./dist ./out_pc ./falas_pc.json
python3 montar_pc.py ./out_pc ../public/logo-cssl.png sistema_no_computador.mp4
```

## Enfermagem e setores solicitantes no computador

Abre pela área de trabalho (ícone "Maqueiros") e pelo Google Chrome. Copie as páginas simuladas para o `dist`
antes de gravar, e passe `login1` para o endereço só aparecer na barra a partir do login:

```bash
cp paginas/desktop.html paginas/novaaba.html ./dist/
python3 falas_enf_pc.py pt_BR-faber-medium.onnx falas_enf_pc
node gravar_enf_pc.mjs ./dist ./out_enfpc ./falas_enf_pc.json
python3 montar_pc.py ./out_enfpc ../public/logo-cssl.png enfermagem_no_computador.mp4 login1
```
