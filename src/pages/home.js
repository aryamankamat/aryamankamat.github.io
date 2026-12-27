import { layout } from '../layout.js';
import { esc, each, spot, role } from '../helpers.js';

function gallery(photos, draft) {
  if (!photos.length && !draft) return '';
  return `<div class="wrap photos">
${each(photos, (p) => `<img src="${esc(p.src)}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}" loading="lazy">`)}
${photos.length ? '' : each(['Event photo', 'The team at work', 'Bar or restaurant floor'], (text) => spot(draft, text))}
</div>`;
}

function quotes(references, draft) {
  if (!references.length && !draft) return '';
  return `<section class="quotes">
  <div class="wrap">
    <h2>References</h2>
    ${each(references, (r) => `<figure><blockquote>${esc(r.quote)}</blockquote><figcaption>${esc(r.name)}, ${esc(r.role)}</figcaption></figure>`)}
    ${references.length ? '' : spot(draft, 'A quote from your Swiss Chalet manager or the event lead')}
  </div>
</section>`;
}

export default (content, draft) => {
  const { jobs, strengths, photos, portrait, references, experience, transfer, certificates } = content;

  return layout(content, {
    file: 'index.html',
    title: 'Aryaman Kamat | Event Coordinator, Toronto and Canada',
    description:
      'Aryaman Kamat: event coordination, guest services, front-of-house supervision, and food and beverage service. Smart Serve certified. Relocating to Toronto.',
    scripts: ['floor.js'],
    body: `<section class="hero">
  <div class="wrap">
    <div class="pitch">
      ${portrait.src ? `<img class="portrait" src="${esc(portrait.src)}" alt="${esc(portrait.alt)}" width="${portrait.w}" height="${portrait.h}">` : spot(draft, 'Your portrait')}
      <h1>Event coordination and guest services, from doors open to last guest out.</h1>
      <p>I’m Aryaman. I’ve supervised a front-of-house team at Swiss Chalet, worked the bar on live event nights and volunteered as an event coordinator. I’m Smart Serve certified, relocating to Toronto and looking for a full-time events or hospitality role in Ontario or anywhere in Canada.</p>
      <div class="actions">
        <a class="btn" href="resume.html">See my resume</a>
        <a class="btn line" href="sample-event-plan.html">Try the event planner</a>
      </div>
    </div>
    <div class="night" role="group" aria-label="An event night, shown as a floor plan">
      <canvas id="floor" role="img" aria-label="Animated floor plan. Each dot is one guest moving from the entrance to the bar and the stage."></canvas>
      <div class="stages">
${each(jobs, (j) => `        <button type="button" data-stage="${j.id}" data-caption="${esc(`${j.title}: ${j.short}`)}" aria-pressed="false">${esc(j.stage)}</button>`)}
      </div>
      <p id="stage-caption">${esc(`${jobs[1].title}: ${jobs[1].short}`)}</p>
      <div class="controls">
        <label for="guests">Guests <output id="guest-count" for="guests">175</output></label>
        <input id="guests" type="range" min="150" max="200" value="175">
        <button id="pause" type="button">Pause</button>
      </div>
      <p class="fine">An illustration, not the real venue. One dot is one guest.</p>
    </div>
  </div>
</section>

<section class="facts" aria-label="At a glance">
  <dl class="wrap">
    <div><dt>supervising restaurant shifts</dt><dd>18 months</dd></div>
    <div><dt>to Shift Supervisor at Swiss Chalet</dt><dd>Promoted</dd></div>
    <div><dt>guests at the student events I supported</dt><dd>150 to 200</dd></div>
    <div><dt>Smart Serve valid until</dt><dd>Sep 2029</dd></div>
  </dl>
</section>

${quotes(references, draft)}

<section id="skills" class="case">
  <div class="wrap">
    <h2>What I bring to an event team</h2>
    <p class="lead">These skills come from restaurant floors, a live events venue and volunteer event work.</p>
    <ol class="flow">
${each(strengths, (s) => `      <li><h3>${esc(s.title)}</h3><p>${esc(s.detail)}</p><p class="where">${esc(s.where)}</p></li>`)}
    </ol>
  </div>
</section>

<section id="experience" class="wrap">
  <h2>Events and hospitality experience</h2>
${each(experience.filter((e) => e.group === 'events'), role)}
  <p class="now">I currently work full-time as a Team Member at Tim Hortons in Sarnia.</p>
</section>

${gallery(photos, draft)}

<section class="plan-ad">
  <div class="wrap">
    <div>
      <h2>Change the ticket count. Watch the plan change.</h2>
      <p>This is a working event planner. Set the tickets, start time and prices, and it works out the turnout, staffing, budget, floor plan and run sheet. The event is fictional. It shows how I think through event logistics.</p>
      <a class="btn" href="sample-event-plan.html">Open the event planner</a>
    </div>
    <ol class="mini" aria-label="Part of the sample run sheet">
      <li><time>18:15</time> Team briefing</li>
      <li><time>18:45</time> Everyone in position</li>
      <li class="doors"><time>19:00</time> Doors open</li>
      <li><time>19:30</time> Welcome and house notes</li>
      <li><time>20:00</time> Food service</li>
      <li><time>22:15</time> Last call</li>
    </ol>
  </div>
</section>

<section class="wrap ready">
  <h2>Certified for hospitality work in Ontario</h2>
  <ul>
${each(certificates.filter((c) => c.group === 'event'), (c) => `    <li><strong>${esc(c.name)}</strong> ${esc(c.use)}${c.expires ? `, valid until ${esc(c.expires)}` : ''}</li>`)}
  </ul>
  <a class="more" href="certifications.html">View all certifications</a>
</section>

<section class="it">
  <div class="wrap">
    <h2>Transferable skills from IT</h2>
    <p class="lead">IT support training taught me to prioritize, write things down and stay calm when something breaks. I use all three on a busy shift.</p>
    <table>
      <thead><tr><th scope="col">What I learned in IT</th><th scope="col">How it applies to events</th></tr></thead>
      <tbody>
${each(transfer, (t) => `        <tr><td>${esc(t.it)}</td><td>${esc(t.event)}</td></tr>`)}
      </tbody>
    </table>
    <a class="btn line" href="about.html#it">See my IT background</a>
  </div>
</section>`,
  });
};
