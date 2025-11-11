# PrismaCut Hub – Ideias de Ferramentas

| Categoria | Ferramenta | Descrição rápida | Viabilidade técnica |
| --- | --- | --- | --- |
| Imagens | Remover fundo (PrismaCut) | IA no navegador via `@imgly/background-removal`. | ✅ Já implementada |
| Imagens | Converter PNG ↔ JPG/WebP | Conversão client-side com `canvas`. | ✅ Alta |
| Imagens | Redimensionar & comprimir | Ajuste de resolução/qualidade antes de exportar. | ✅ Alta |
| Imagens | Gerar favicon & ícones | Upload de logo → múltiplos tamanhos + manifest. | 🟡 Média |
| Imagens | Adicionar marca d’água | Sobrepor texto/imagem configurável. | 🟡 Média |
| Vídeo/Áudio | Baixar vídeo do YouTube | Backend com `yt-dlp`; oferece MP4/WEBM. | 🔴 Baixa (requer servidor, políticas YouTube) |
| Vídeo/Áudio | Extrair áudio do YouTube | Similar ao anterior, exporta MP3/OGG. | 🔴 Baixa |
| Vídeo/Áudio | Cortar/clipar vídeo curto | Processamento com FFmpeg no backend. | 🟡 Média |
| Documentos | Converter PDF ↔ imagem | Usar `pdf.js` para visualizar/baixar imagens. | 🟡 Média |
| Documentos | Unir/dividir PDFs | `pdf-lib` ou serviço backend. | 🟡 Média |
| Utilidades | Compactar arquivos | Zip client-side (JSZip) para até ~200 MB. | 🟡 Média |
| Utilidades | Gerar QR Code | Criar QR via `qrcode` lib; opcionalmente customizar. | ✅ Alta |
| Utilidades | Assinatura digital simples | Captura de assinatura + exportação PNG/PDF. | 🟡 Média |

Legenda: ✅ pronto/alcançável sem backend pesado · 🟡 exige planejamento extra · 🔴 depende de backend robusto e atenção legal/política.

---

## Roadmap Proposto

### Fase 0 – Organização (1 semana)
- **Setup**: Repositório monorepo (`/apps/web`, `/apps/server` opcional).
- **Design system**: Reaproveitar visual do PrismaCut; definir tokens/UI kit.
- **Infra**: Planejar hosting estático (Vercel/Netlify) + backend serverless (caso necessário).
- **SEO Base**: Páginas “learn/” com conteúdo otimizado, metadados e schema.

### Fase 1 – MVP Imagem (2-3 semanas)
- ✅ Migração para **Angular 17** com build Vite/esbuild e arquitetura de cards standalone.
- ✅ Hub inicial com PrismaCut + Format Switch, rotas reais e About.
- ✅ Persistência de preferências (formato/qualidade) e telemetria local.
- Adicionar redimensionamento/compressão de imagens.
- Criar painel de preferências (tema, telemetria, formato padrão).
- Integrar monitoramento externo (analytics real / logs).

### Fase 2 – Utilidades Client-side (2-4 semanas)
- Implementar QR Code generator, marca d’água e favicon builder.
- Converter PDF ↔ imagem e compressão/resize em lote.
- Criar sistema de jobs assíncronos no navegador com feedback de progresso.
- Adicionar testes e2e (Playwright) para fluxo principal.

### Fase 3 – Ferramentas que exigem backend (4-6 semanas)
- Configurar API Node/Cloudflare Workers com fila de tarefas.
- Integrar `yt-dlp`/FFmpeg para download/clipagem com cache + rate limiting.
- Implementar limites de uso e autenticação opcional (OAuth ou magic link).
- Revisar aspectos legais (ToS YouTube, direitos autorais).
- Campanhas de backlink/PR com blogs e diretórios.

### Fase 4 – Polimento & Escala (contínuo)
- Otimizar performance (code splitting, lazy loading de libs pesadas).
- Internacionalização (pt-BR, en-US, es-ES).
- Plano freemium: quotas diárias, landing de pricing, webhook para pagamentos.
- Conteúdo educacional/tutorial para cada tool (SEO).
- Monitoramento contínuo (Search Console, GA4, heatmaps).

---

## Próximos Passos Imediatos
- Criar painel de preferências com toggles (telemetria, formato, temas).
- Iniciar desenvolvimento do QR Code generator (follow card pattern).
- Configurar Storybook ou documentação viva dos componentes.
- Mapear dicionário de telemetria e definir envio externo (PostHog/GA4).


