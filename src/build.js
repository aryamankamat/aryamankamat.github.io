import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import home from './pages/home.js';
import planner from './pages/planner.js';
import certificates from './pages/certificates.js';
import about from './pages/about.js';
import resume from './pages/resume.js';
import notFound from './pages/not-found.js';

export const root = new URL('../', import.meta.url);

const pages = {
  'index.html': home,
  'sample-event-plan.html': planner,
  'certifications.html': certificates,
  'about.html': about,
  'resume.html': resume,
  '404.html': notFound,
};

export const loadContent = () => JSON.parse(readFileSync(new URL('content/content.json', root), 'utf8'));

export function render(content, draft = false) {
  return Object.fromEntries(Object.entries(pages).map(([file, page]) => [file, page(content, draft)]));
}

function sitemap({ site }) {
  const urls = Object.keys(pages)
    .filter((file) => file !== '404.html')
    .map((file) => `  <url><loc>${site.url}/${file === 'index.html' ? '' : file}</loc><lastmod>${site.updated}</lastmod></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}

export function build(content = loadContent()) {
  const files = render(content);
  files['sitemap.xml'] = sitemap(content);
  files['robots.txt'] = `User-agent: *\nAllow: /\nDisallow: /editor/\nSitemap: ${content.site.url}/sitemap.xml\n`;
  for (const file in files) writeFileSync(new URL(file, root), files[file]);
  return Object.keys(files).length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(`Built ${build()} files`);
