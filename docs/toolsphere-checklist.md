## ToolSphere Checklist

### ✅ Concluído
1. **Stack & Infra**
   - Migrar PrismaCut para Angular 17 com build Vite/esbuild.
   - Implementar arquitetura modular (cards standalone + lazy loading).
   - Configurar roteamento real (`/`, `/about`, `/tools/*`).
   - Dockerfile multi-stage + docker-compose para build/serve.
2. **UX & Identidade**
   - Criar hub com cards e prévia embutida.
   - Página “About” com highlights e roadmap.
   - Identidade visual refinada (paleta atualizada, gradientes, logo orbital).
   - Landing minimalista + seletor de idioma.
3. **Ferramentas**
   - PrismaCut (remoção de fundo no navegador).
   - Format Switch (conversão em lote, slider de qualidade, reprocessar e baixar tudo).
4. **Estado & Telemetria**
   - `PreferencesService` com persistência (formato, qualidade, último card, opt-in).
   - `TelemetryService` com buffer local e eventos básicos (hub, conversões, downloads).
5. **SEO inicial**
   - Páginas estáticas `/learn/image-converter` e `/learn/remove-background` com metadados + JSON-LD.
   - Script `npm run sitemap` (ver `README.md`).
   - Estratégia documentada em `docs/backlinks-plan.md`.

---

### 🚧 Em Progresso / Planejado
1. **Painel de Preferências**
   - UI para toggles (telemetria, formato padrão, tema) e resumo de métricas locais.
2. **Novas Ferramentas Client-side**
   - QR Code Generator.
   - Marca d’água em imagens.
   - Favicon/Icon builder.
   - Conversor/Compressor com resize e presets.
3. **Documentação & Design System**
   - Storybook ou docs vivos com tokens + componentes.
   - Logo vectorial final (versões light/dark) e manual de aplicação.
4. **Telemetria Externa**
   - Escolher provedor (PostHog, GA4, outra).
   - Definir dicionário de eventos/propriedades.
   - Estratégia de envio (sendBeacon, worker).

---

### 🧭 Roadmap Futuro
1. **Utilidades Avançadas**
   - Conversor PDF ↔ imagem, merge/split PDF.
   - Compactador ZIP (JSZip) com progresso.
2. **Ferramentas com Backend**
   - API serverless + fila para yt-dlp/FFmpeg.
   - Limites de uso, autenticação opcional, cache.
3. **Escala & Produto**
   - Internacionalização (pt-BR, en-US, es-ES).
   - Plano freemium (quotas, billing, landing pricing).
   - Tutoriais/SEO e conteúdo educativo por ferramenta.
4. **Qualidade**
   - Testes e2e (Playwright) para fluxos críticos.
   - Observabilidade (Sentry/LogRocket) e monitoramento de performance.


