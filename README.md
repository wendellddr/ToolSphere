# Toolsphere

This project now runs on [Angular 20](https://angular.dev) with full SSR support.

## Development server

Run `ng serve` for the classic CSR dev server or `npm run dev:ssr` to test the SSR experience locally. Navigate to `http://localhost:4200/`. Both commands support live-reload when you change the source files.

### YouTube Extractor API (NestJS)

The extractor backend agora roda em [NestJS](https://nestjs.com/). Ele depende de [`yt-dlp`](https://github.com/yt-dlp/yt-dlp) e `ffmpeg` estarem disponíveis na máquina que executa a API.

1. Instale `yt-dlp` e `ffmpeg` (use o script `scripts/install-ytdlp.ps1` do projeto Bot-Spotify como referência, se preferir).
2. Na raiz `toolsphere/`, rode `npm run server` para iniciar o NestJS (`npm --prefix api run start:dev`). O servidor sobe por padrão na porta `5001`.
3. Em outro terminal, mantenha o front (`npm start`) em execução. Durante o desenvolvimento o app consome `http://localhost:5001/api/youtube-extractor`.

Variáveis de ambiente suportadas pelo backend:

- `API_PORT`: define a porta usada pelo NestJS (default `5001`).
- `YTDLP_PATH`: caminho completo para o binário do `yt-dlp`, caso não esteja no `PATH`.

Para customizar a URL da API no front-end:

- Defina `window.__TOOLSPHERE_API_BASE__ = 'https://seu-dominio.com'` antes do bootstrap do Angular, **ou**
- Adicione `<meta name="toolsphere-api-base" content="https://seu-dominio.com">` em `index.html`.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Docker / Docker Compose

To run the SSR frontend and the NestJS backend together:

```bash
docker compose up --build
```

- Frontend (SSR Node server): http://localhost:8081
- Backend: http://localhost:5001 (also available via `http://localhost:8081/api/*` thanks to the built-in proxy)
- Change the exposed ports directly in `docker-compose.yml` if needed.

Stop everything with:

```bash
docker compose down
```

The runtime container now exposes the SSR Node app on port `4000` (mapped to `8081` by default). Static-only nginx builds are no longer needed; use the SSR image above for production deployments.

## SEO & Conteúdo

- Páginas estáticas de conteúdo:
  - `/learn/image-converter`
  - `/learn/remove-background`
- Cada página inclui metadados (`<title>`, descrição, `og:*`, `twitter:*`) e JSON-LD (`SoftwareApplication` + FAQ).
- Para pré-renderizar HTML estático (para bots), rode:

```bash
npm run build:static
# gera dist/toolsphere/browser, dist/toolsphere/browser/sitemap.xml e dist/toolsphere/prerender
```

### Sitemap
- Ajuste o domínio exportando `SITEMAP_BASE_URL` se necessário:

```bash
SITEMAP_BASE_URL=https://toolsphere.com npm run sitemap
```

- Publique `sitemap.xml` gerado na raiz pública (ex.: no mesmo bucket/CDN do build).
- Envie a URL em `https://search.google.com/search-console` → Sitemaps.

### Search Console & Monitoramento
- Validar domínio (DNS) no Google Search Console.
- Submeter `https://seu-dominio.com/sitemap.xml` em **Sitemaps**.
- Monitorar relatórios de cobertura, páginas com mais cliques e queries com maior CTR.
- Ajustar conteúdo/metadados periodicamente com base nesses insights.

### Backlinks e Divulgação
- Estratégia detalhada em [`docs/backlinks-plan.md`](docs/backlinks-plan.md).
- Materiais prontos: posts/guest posts/diretórios em [`docs/content`](docs/content) e press kit em [`docs/press-kit.md`](docs/press-kit.md).
- Foque em guest posts, diretórios, comunidades e press kit.
- Registre resultados e novos backlinks no Search Console (Relatório de links).

