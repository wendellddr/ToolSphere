#!/usr/bin/env node

/**
 * Prerender ToolSphere routes into static HTML using Puppeteer.
 * This script assumes `npm run build` was executed first.
 */

const { resolve, dirname, join } = require('path');
const { mkdirSync, existsSync, writeFileSync } = require('fs');
const httpServer = require('http-server');
const puppeteer = require('puppeteer');

const PORT = process.env.PRERENDER_PORT || 4300;
const HOST = '127.0.0.1';
const ROUTES = ['/', '/about', '/tools/prismacut', '/tools/format-switch', '/learn/image-converter', '/learn/remove-background'];

const distBrowserDir = resolve(__dirname, '../dist/toolsphere/browser');
const outputDir = resolve(__dirname, '../dist/toolsphere/prerender');

async function ensureDirectory(path) {
  if (!existsSync(path)) {
    mkdirSync(path, { recursive: true });
  }
}

async function startServer() {
  if (!existsSync(distBrowserDir)) {
    throw new Error('dist/toolsphere/browser not found. Run `npm run build` before prerender.');
  }
  const server = httpServer.createServer({ root: distBrowserDir, gzip: true, showDir: false, cache: -1 });
  await new Promise((resolvePromise) => server.listen(PORT, HOST, resolvePromise));
  return server;
}

async function prerender() {
  await ensureDirectory(outputDir);
  const server = await startServer();
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();

  for (const route of ROUTES) {
    const url = `http://${HOST}:${PORT}${route}`;
    console.log(`📄 Prerendering ${url}`);
    await page.goto(url, { waitUntil: 'networkidle0' });
    const html = await page.content();

    const sanitized = route === '/' ? '' : route.replace(/^\//, '');
    const outDir = resolve(outputDir, sanitized);
    await ensureDirectory(outDir);
    const outFile = join(outDir, 'index.html');
    writeFileSync(outFile, html);
    console.log(`   → ${outFile}`);
  }

  await browser.close();
  server.close();
  console.log(`✅ Prerender complete (${ROUTES.length} routes). Output: ${outputDir}`);
}

prerender().catch((error) => {
  console.error('❌ Prerender failed:', error);
  process.exit(1);
});

