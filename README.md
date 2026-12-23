# Site Disnove (estrutura do Gaivota, ProfitizeBuild)
- `npm install`, `npm run dev` abre em http://localhost:5173
- `npm run build` gera `dist/`, a pasta que vai para a hospedagem
- Textos: `index.html`. Lojas, WhatsApp e lista de modelos: topo de `src/main.js`. Cores e tamanhos: topo de `src/styles/site.css`
- Vídeo da abertura: quadros em `public/frames/praia/`. Volta no carro: `public/frames/volta/`. Cada pasta tem um `manifest.json` com o número de quadros
- Trocar um vídeo: `ffmpeg -i video.mp4 -vf "fps=15,scale=1280:-2" -c:v libwebp -quality 72 public/frames/praia/%04d.webp` e acertar o `count` no `manifest.json`
- Fotos: `public/img/` (praia, retrato, ponte, farol, estrada) e `public/cars/`
- Antes de publicar: aprovação da Disnove, apagar a linha `noindex` e o aviso "Versão de apresentação" em `index.html`
