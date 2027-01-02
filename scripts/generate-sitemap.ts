import fs from 'node:fs';
import path from 'node:path';
import { SEED_ARTICLES } from '../src/data/articlesSeed';
import { PRODUCTS } from '../src/data/catalog';

const SITE_ORIGIN = 'https://nusacart.com';
const SAFE_SLUG_REGEX = /^[a-z0-9-]+$/;

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeDate(value?: string): string {
  const fallback = new Date().toISOString().slice(0, 10);
  if (!value) return fallback;
  const iso = value.trim().slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : fallback;
}

function buildSitemapXml(): { xml: string; count: number } {
  const today = new Date().toISOString().slice(0, 10);
  const seen = new Set<string>();
  const entries: SitemapEntry[] = [];

  const add = (entry: SitemapEntry) => {
    if (seen.has(entry.loc)) return;
    seen.add(entry.loc);
    entries.push(entry);
  };

  // Core public pages
  add({ loc: `${SITE_ORIGIN}/`, lastmod: today, changefreq: 'daily', priority: '1.0' });
  add({ loc: `${SITE_ORIGIN}/katalog`, lastmod: today, changefreq: 'daily', priority: '0.9' });
  add({ loc: `${SITE_ORIGIN}/artikel`, lastmod: today, changefreq: 'weekly', priority: '0.8' });
  add({ loc: `${SITE_ORIGIN}/cara-pesan`, lastmod: today, changefreq: 'monthly', priority: '0.7' });
  add({ loc: `${SITE_ORIGIN}/tentang`, lastmod: today, changefreq: 'monthly', priority: '0.6' });
  add({ loc: `${SITE_ORIGIN}/kontak`, lastmod: today, changefreq: 'monthly', priority: '0.6' });

  // Public products
  for (const product of PRODUCTS) {
    if (product.labelStok === 'Arsip') continue;
    const slug = product.slug.trim().toLowerCase();
    if (!SAFE_SLUG_REGEX.test(slug)) continue;
    add({
      loc: `${SITE_ORIGIN}/produk/${slug}`,
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  // Published articles
  for (const article of SEED_ARTICLES) {
    if (article.status !== 'Terbit') continue;
    const slug = article.slug.trim().toLowerCase();
    if (!SAFE_SLUG_REGEX.test(slug)) continue;
    add({
      loc: `${SITE_ORIGIN}/artikel/${slug}`,
      lastmod: normalizeDate(article.publishedAt),
      changefreq: 'monthly',
      priority: '0.7',
    });
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map((entry) => {
      const lastmodTag = entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : '';
      return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>${lastmodTag}\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`;
    }),
    '</urlset>',
    '',
  ];

  return { xml: lines.join('\n'), count: entries.length };
}

function main(): void {
  const { xml, count } = buildSitemapXml();
  const outPath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, xml, 'utf8');
  console.log(`Generated ${outPath} with ${count} canonical URLs.`);
}

main();
