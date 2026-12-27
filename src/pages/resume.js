import { layout } from '../layout.js';
import { esc, each, newTab } from '../helpers.js';

const job = (e) => `<article>
  <h3>${esc(e.role)}, ${esc(e.org)}</h3>
  <p class="when">${esc(e.dates)} · ${esc(e.place)}</p>
  ${e.onResume === 'points' ? `<ul>${each(e.points, (p) => `<li>${esc(p)}</li>`)}</ul>` : `<p>${esc(e.summary)}</p>`}
</article>`;

const certText = (c) => `${c.name} (${c.expires ? `valid until ${c.expires}` : c.issued})`;
const languageText = (l) => (l.level ? `${l.name} (${l.level.toLowerCase()})` : l.name);

export default (content) => {
  const { site, person, skills, experience, certificates, education, resumePdf } = content;

  return layout(content, {
    file: 'resume.html',
    title: 'Resume: Event Coordination and Guest Services | Aryaman Kamat',
    description:
      'One-page resume for Aryaman Kamat: event coordination, guest services, front-of-house supervision, Smart Serve certified, relocating to Toronto.',
    cls: 'cv-page',
    body: `<div class="wrap cv-bar">
  <p>One page, ready to print or save as a PDF.</p>
  <div class="cv-actions">
    ${resumePdf ? newTab(resumePdf, 'Open the PDF', 'btn line') : ''}
    <button class="btn" type="button" data-print>Print or save as PDF</button>
  </div>
</div>
<div class="cv">
  <header>
    <h1>${esc(person.name)}</h1>
    <p><strong>${esc(person.role)}</strong></p>
    <p><a href="mailto:${esc(person.email)}">${esc(person.email)}</a> · <a href="${esc(person.linkedin)}">linkedin.com/in/aryaman-kamat</a> · <a href="${esc(site.url)}">aryamankamat.github.io</a><br>${esc(person.location)} Valid driver’s licence and own car.</p>
  </header>
  <section>
    <h2>Professional summary</h2>
    <p>Former restaurant shift supervisor and volunteer event coordinator with front-of-house, food and beverage service, bartending and guest relations experience. Supervised restaurant staff through peak service at Swiss Chalet, and supported ticketing, bar service, inventory and promotion at student events of 150 to 200 guests. Smart Serve and Food Handler certified. Quick to learn new event, booking and POS software. ${esc(person.availability)}</p>
  </section>
  <section>
    <h2>Core skills</h2>
${each(skills, (s) => `    <p><strong>${esc(s.title)}:</strong> ${esc(s.items.join(', '))}</p>`)}
    <p><strong>Languages:</strong> ${esc(person.languages.map(languageText).join(', '))}</p>
  </section>
  <section>
    <h2>Hospitality and event experience</h2>
${each(experience.filter((e) => e.group === 'events'), job)}
  </section>
  <section>
    <h2>Additional experience</h2>
${each(experience.filter((e) => e.group !== 'events'), job)}
  </section>
  <section>
    <h2>Certifications</h2>
    <p>${esc(certificates.map(certText).join(', '))}</p>
  </section>
  <section>
    <h2>Education</h2>
${each(education, (e) => `    <p><strong>${esc(e.award)}</strong>, ${esc(e.school)}, ${esc(e.dates)}</p>`)}
  </section>
</div>`,
  });
};
