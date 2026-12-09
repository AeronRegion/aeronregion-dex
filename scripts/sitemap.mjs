// Writes dist/sitemap.xml after the build: every built page except admin and the per-month usage views
// (those are data views nobody searches for; /usage/ itself is listed). Run by `npm run build`.
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const SITE = 'https://dex.aeronregion.net';
const skip = (p) => p.startsWith('/admin/') || p === '/404/' || (p.startsWith('/usage/') && p !== '/usage/') || p.startsWith('/calc/sets') || p.startsWith('/sets/');
const urls = [];
const walk = (dir, url) => {
  for (const name of readdirSync(dir)) {
    const f = join(dir, name);
    if (statSync(f).isDirectory()) walk(f, `${url}${name}/`);
    else if (name === 'index.html' && !skip(url)) urls.push(url);
  }
};
walk('dist', '/');
urls.sort();
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`sitemap: ${urls.length} pages`);
