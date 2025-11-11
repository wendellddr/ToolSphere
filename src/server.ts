import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { createProxyMiddleware } from 'http-proxy-middleware';
import type { IncomingMessage, ServerResponse } from 'node:http';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();
const apiProxyTarget = process.env['API_PROXY_TARGET'] ?? 'http://localhost:5001';
const ssrPort = Number(process.env['PORT'] ?? 4000);
const ssrHost = process.env['SSR_HOST'] ?? '127.0.0.1';

/**
 * Ensure server-side fetch requests resolve against the local SSR host/port.
 */
const originalFetch = globalThis.fetch;
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  try {
    if (input instanceof Request) {
      const normalizedUrl = normalizeUrl(new URL(input.url), ssrHost, ssrPort).toString();
      const request = new Request(normalizedUrl, input);
      return await originalFetch(request, init);
    }
    const normalized = normalizeInput(input, ssrHost, ssrPort);
    return await originalFetch(normalized, init);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('[ssr] fetch rewrite failed, falling back to original URL', error);
    return originalFetch(input as RequestInfo, init);
  }
}) as typeof fetch;

/**
 * Proxy API requests to the NestJS backend.
 */
const apiProxy = createProxyMiddleware({
  target: apiProxyTarget,
  changeOrigin: true,
  proxyTimeout: 30_000,
  onError: (err: Error, _req: IncomingMessage, res: ServerResponse<IncomingMessage>) => {
    console.error('[ssr] API proxy error', err);
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
    }
    res.end(
      JSON.stringify({
        error: 'bad_gateway',
        message: 'Failed to reach the API service.',
      }),
    );
  },
} as Parameters<typeof createProxyMiddleware>[0]);

app.use('/api', apiProxy);

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);

function normalizeInput(input: RequestInfo | URL, host: string, port: number): RequestInfo | URL {
  if (input instanceof URL) {
    return normalizeUrl(input, host, port);
  }
  if (typeof input === 'string') {
    if (input.startsWith('http://') || input.startsWith('https://')) {
      return normalizeUrl(new URL(input), host, port).toString();
    }
    if (input.startsWith('/')) {
      return new URL(input, `http://${host}:${port}`).toString();
    }
  }
  return input;
}

function normalizeUrl(url: URL, host: string, port: number): URL {
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
    url.hostname = host;
    url.port = String(port);
    url.protocol = 'http:';
  }
  return url;
}
