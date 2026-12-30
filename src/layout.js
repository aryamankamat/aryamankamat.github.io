import { esc, each, newTab } from './helpers.js';

const NAV = [
  ['index.html#skills', 'Skills'],
  ['index.html#experience', 'Experience'],
  ['sample-event-plan.html', 'Event planner'],
  ['certifications.html', 'Certifications'],
  ['about.html', 'About'],
];

// JSON-LD for Google
const searchData = ({ site, person, skills, education, certificates }) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  dateModified: site.updated,
  mainEntity: {
    '@type': 'Person',
    name: person.name,
    url: `${site.url}/`,
    email: `mailto:${person.email}`,
    description: 'Event coordination and guest services candidate based in Toronto and open to roles across Canada.',
    sameAs: [person.linkedin, person.github],
    knowsAbout: skills.flatMap((s) => s.items),
    knowsLanguage: person.languages.map((l) => l.name),
    alumniOf: education.map((e) => ({ '@type': 'CollegeOrUniversity', name: e.school })),
    hasCredential: certificates.map((c) => ({ '@type': 'EducationalOccupationalCredential', name: c.name })),
  },
});

const footer = ({ site, person }) => `<footer id="contact">
  <div class="wrap">
    <h2>Hiring for your events team? Let’s talk.</h2>
    <p>I’m looking for Event Coordinator, Events Assistant, Banquet and Guest Services roles. I live in Toronto, I can start right away, and I’m open to full-time roles across Ontario and the rest of Canada, including evenings and weekends.</p>
    <p class="mail"><a href="mailto:${person.email}">${person.email}</a></p>
    <div class="actions">
      <button class="btn" type="button" data-copy="${person.email}">Copy email</button>
      ${newTab(person.linkedin, 'LinkedIn', 'btn line')}
      <a class="btn line" href="resume.html">Resume</a>
    </div>
    <p class="fine">© ${site.updated.slice(0, 4)} Aryaman Kamat. ${newTab(person.github, 'GitHub')}</p>
  </div>
</footer>`;

export function layout(content, { file, title, description, body, scripts = [], cls = '' }) {
  const { site } = content;
  const canonical = file === 'index.html' ? `${site.url}/` : `${site.url}/${file}`;
  const json = JSON.stringify(searchData(content)).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#2f2ce0">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.url}/assets/img/share.png">
<meta property="og:image:alt" content="Aryaman Kamat, event coordination and guest experience">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/icon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/site.css">
${file === 'index.html' ? `<script type="application/ld+json">${json}</script>\n` : ''}</head>
<body${cls ? ` class="${cls}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="name" href="index.html">Aryaman Kamat</a>
    <button id="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main">
${each(NAV, ([href, text]) => `      <a href="${href}"${href === file ? ' aria-current="page"' : ''}>${text}</a>`)}
      <a class="cta" href="resume.html"${file === 'resume.html' ? ' aria-current="page"' : ''}>Resume</a>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
${footer(content)}
<script type="module" src="assets/js/site.js"></script>
${each(scripts, (s) => `<script type="module" src="assets/js/${s}"></script>`)}
</body>
</html>
`;
}
