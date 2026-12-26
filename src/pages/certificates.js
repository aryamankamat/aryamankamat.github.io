import { layout } from '../layout.js';
import { esc, each, newTab, spot, isPdf } from '../helpers.js';

const groups = [
  ['event', 'Hospitality and food service', 'Responsible alcohol service, food safety and accessible customer service.'],
  ['marketing', 'Marketing and event promotion', 'Digital marketing training I can apply to promoting events.'],
  ['workplace', 'Workplace training', 'Health and safety training completed in Ontario.'],
];

function scan(cert, draft) {
  if (!cert.file) return spot(draft, 'Certificate image or PDF');
  const view = `View certificate<span class="sr">: ${esc(cert.name)}</span>`;
  if (isPdf(cert.file)) return newTab(cert.file, view);
  return newTab(cert.file, `<img src="${esc(cert.file)}" alt="${esc(cert.name)}" loading="lazy">`);
}

function row(cert, draft) {
  const details = [
    esc(cert.issuer),
    `Issued ${esc(cert.issued)}${cert.expires ? `, valid until ${esc(cert.expires)}` : ''}`,
    cert.id && `ID ${esc(cert.id)}`,
    cert.url && newTab(cert.url, `Verify<span class="sr"> ${esc(cert.name)}</span>`),
  ].filter(Boolean);

  return `    <li>
      <div><h3>${esc(cert.name)}</h3><p>${esc(cert.use)}</p></div>
      <p class="when">${details.join('<br>')}</p>
      ${cert.file || draft ? `<div class="scan">${scan(cert, draft)}</div>` : ''}
    </li>`;
}

export default (content, draft) =>
  layout(content, {
    file: 'certifications.html',
    title: 'Smart Serve, Food Handler and Marketing Certifications | Aryaman Kamat',
    description:
      'Certifications held by Aryaman Kamat: Smart Serve, Food Handler, AODA customer service, and digital marketing from Google and HubSpot.',
    body: `<section class="head">
  <div class="wrap">
    <h1>Certifications</h1>
    <p class="lead">Training in responsible service, food safety, accessibility and digital marketing.</p>
  </div>
</section>
${each(groups, ([key, title, intro]) => `<section class="wrap certs">
  <h2>${title}</h2>
  <p class="lead">${intro}</p>
  <ul>
${each(content.certificates.filter((c) => c.group === key), (c) => row(c, draft))}
  </ul>
</section>`)}`,
  });
