# Vitinho Birdwatching Tours

Landing page local em Vite, React e TypeScript para publicação futura na Vercel. Conteúdo público em inglês (`/en/`) e português (`/pt/`). O espanhol fica pendente de validação de conteúdo e não é publicado.

## Executar

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

O build gera HTML pré-renderizado para `/en/` e `/pt/`. Configure `SITE_URL` com o domínio final para gerar canonical, hreflang e sitemap. A página inicial redireciona para `/en/`.

## Mapas dos destinos

O mapa interativo usa o estilo e o carregamento direto do Mapbox GL JS do Bubble Maps. Ele abre na escala da América Latina, aproxima as duas regiões quando entra em foco e mantém as duas demarcações visíveis ao alternar o destino. Clique no outro contorno ou na legenda para trocar o destino, o texto e o carrossel. Configure `MAPBOX_TOKEN` com um token público de leitura do Mapbox no ambiente local e na Vercel. A função `/api/mapbox` entrega esse token público ao navegador em tempo de execução; ele fica visível na resposta e nas requisições ao Mapbox. Restrinja o token ao domínio do site no painel do Mapbox. Os contornos ilustram regiões turísticas e não representam limites oficiais dos biomas nem roteiros garantidos. Sem o token ou suporte a WebGL, o site exibe uma imagem do mapa.

## Fotografias

As fotos do acervo inicial ficam em `src/assets/images/`; suas versões JPEG menores ficam em `public/media/` e podem ser refeitas com `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/prepare-images.ps1`. As fotos recebidas depois foram otimizadas a partir dos arquivos enviados e também estão em `public/media/`. O mapeamento das imagens está em `src/media.ts`.

As prévias das espécies ficam em `public/media/species-*.jpg`. A origem, autoria e licença das imagens externas, assim como a atribuição das fotos identificadas como feitas por Vitinho, estão em `src/speciesPhotos.ts` e aparecem junto às fotos. A foto de Ronald foi convertida do HEIC fornecido para `public/media/ronald-800.jpg`. O retrato de Daiani, as fotos históricas e os registros de campo enviados foram incorporados às seções correspondentes.

Antes da publicação, confirme os créditos das fotos do acervo cuja autoria não foi identificada.

## Contato

O WhatsApp funciona com o número informado no briefing. O formulário usa `api/contact.ts` como Vercel Function e Resend. Configure `RESEND_API_KEY` e `RESEND_FROM` na Vercel; o endereço de envio precisa estar em um domínio autenticado no Resend. Sem isso, o formulário informa falha e oferece WhatsApp e e-mail. Não coloque credenciais em variáveis `VITE_`.

O formulário coleta apenas dados para responder à solicitação, exige consentimento e aplica validação no cliente e no servidor, campo isca e tempo mínimo de preenchimento. Antes de publicar, confirme o texto de privacidade/LGPD, o domínio, as imagens, os créditos e o endereço de envio com o cliente. Se houver abuso real, ative limite de requisições na borda da Vercel.
