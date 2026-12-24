import { layout } from '../layout.js';
import { esc, each, newTab, spot, isPdf } from '../helpers.js';

const groups = [
  ['event', 'Ready to work an event in Ontario', 'Alcohol service, food safety, accessibility and workplace safety.'],
  ['marketing', 'Able to help fill the room', 'Digital marketing training that supports event promotion.'],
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
      <div class="scan">${scan(cert, draft)}</div>
    </li>`;
}

export default (content, draft) =>
  layout(content, {
    file: 'certifications.html',
    title: 'Smart Serve, Food Handler and Marketing Certificates | Aryaman Kamat',
    description:
      'Certificates held by Aryaman Kamat: Smart Serve, Food Handler, AODA customer service, Ontario worker safety, and digital marketing from Google and HubSpot.',
    body: `<section class="head">
  <div class="wrap">
    <h1>Certificates</h1>
    <p class="lead">Smart Serve and food safety for the event floor, and marketing training for filling it.</p>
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
