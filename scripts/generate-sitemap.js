#!/usr/bin/env node

/**
 * Simple sitemap generator for ToolSphere static routes.
 * Writes the XML file into dist/toolsphere/browser/sitemap.xml (after build)
 * and to ./sitemap.xml for convenience.
 */

const { SitemapStream, streamToPromise } = require('sitemap');
const { createWriteStream, mkdirSync, existsSync } = require('fs');
const { resolve } = require('path');

const BASE_URL = process.env.SITEMAP_BASE_URL || 'https://toolsphere.example.com';

const ROUTES = [
  '/',
  '/about',
  '/tools/prismacut',
  '/tools/format-switch',
  '/learn/image-converter',
  '/learn/remove-background'
];

async function generate() {
  const distDir = resolve(__dirname, '../dist/toolsphere/browser');
  if (!existsSync(distDir)) {
    mkdirSync(distDir, { recursive: true });
  }

  const sitemapStream = new SitemapStream({ hostname: BASE_URL });

  ROUTES.forEach((url) => {
    sitemapStream.write({
      url,
      changefreq: 'weekly',
      priority: url === '/' ? 1.0 : 0.8,
      lastmod: new Date()
    });
  });
  sitemapStream.end();

  const data = await streamToPromise(sitemapStream).then((sm) => sm.toString());

  // Write to project root
  const rootPath = resolve(__dirname, '../sitemap.xml');
  createWriteStream(rootPath).write(data);

  // Write to dist folder (after build)
  const distPath = resolve(distDir, 'sitemap.xml');
  createWriteStream(distPath).write(data);

  console.log(`✅ Sitemap generated with ${ROUTES.length} routes.`);
  console.log(`   Domain: ${BASE_URL}`);
  console.log(`   Files: ${rootPath} , ${distPath}`);
}

generate().catch((error) => {
  console.error('❌ Failed to generate sitemap:', error);
  process.exit(1);
});

