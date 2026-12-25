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
  const { person, skills, experience, certificates, education, resumePdf } = content;

  return layout(content, {
    file: 'resume.html',
    title: 'Resume: Event Coordination and Guest Services | Aryaman Kamat',
    description:
      'One-page resume for Aryaman Kamat: event coordination, guest services, front-of-house supervision, Smart Serve certified, relocating to Toronto.',
    cls: 'cv-page',
    body: `<div class="wrap cv-bar">
  <p>One page, ready to print or save as a PDF.</p>
  <div>
    ${resumePdf ? newTab(resumePdf, 'Open the PDF', 'btn line') : ''}
    <button class="btn" type="button" data-print>Print or save as PDF</button>
  </div>
</div>
<div class="cv">
  <header>
    <h1>${esc(person.name)}</h1>
    <p><strong>${esc(person.role)}</strong></p>
    <p>${esc(person.email)} · linkedin.com/in/aryaman-kamat · aryamankamat.github.io<br>${esc(person.location)}</p>
  </header>
  <section>
    <h2>Professional summary</h2>
    <p>Hospitality professional with experience supervising front-of-house teams, resolving guest concerns and delivering a consistent guest experience in high-volume food and beverage settings. Volunteer event coordinator for student events of 150 to 200 guests, supporting ticketing, bar service, inventory and promotion. Smart Serve and Food Handler certified. Quick to learn event and booking software thanks to an IT background. ${esc(person.availability)}</p>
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
