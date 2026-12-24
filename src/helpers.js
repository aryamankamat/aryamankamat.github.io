export const esc = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export const each = (list, fn) => list.map(fn).join('\n');

export const newTab = (href, text, cls = '') =>
  `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}" target="_blank" rel="noopener">${text}</a>`;

// Empty media slots show up while editing, never on the live site.
export const spot = (draft, text) => (draft ? `<div class="spot">${esc(text)}</div>` : '');

export const isPdf = (file) => /\.pdf$/i.test(file);

export const role = (e) => `<article class="job">
  <p class="when">${esc(e.dates)}<br>${esc(e.place)}</p>
  <div>
    <h3>${esc(e.role)}</h3>
    <p class="org">${esc(e.org)}</p>
    <p>${esc(e.summary)}</p>
    ${e.points.length ? `<ul>${each(e.points, (p) => `<li>${esc(p)}</li>`)}</ul>` : ''}
  </div>
</article>`;
