import { layout } from '../layout.js';
import { esc, each, spot, role } from '../helpers.js';

function gallery(photos, draft) {
  if (!photos.length && !draft) return '';
  return `<div class="wrap photos">
${each(photos, (p) => `<img src="${esc(p.src)}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}" loading="lazy">`)}
${photos.length ? '' : each(['Thursday event photo', 'The team at work', 'Bar or door set-up'], (text) => spot(draft, text))}
</div>`;
}

function quotes(references, draft) {
  if (!references.length && !draft) return '';
  return `<section class="quotes">
  <div class="wrap">
    <h2>What people I worked with say</h2>
    ${each(references, (r) => `<figure><blockquote>${esc(r.quote)}</blockquote><figcaption>${esc(r.name)}, ${esc(r.role)}</figcaption></figure>`)}
    ${references.length ? '' : spot(draft, 'A quote from your Swiss Chalet manager or the event lead')}
  </div>
</section>`;
}

export default (content, draft) => {
  const { jobs, photos, portrait, references, experience, transfer, certificates } = content;

  return layout(content, {
    file: 'index.html',
    title: 'Aryaman Kamat | Event Coordinator, Toronto and Ontario',
    description:
      'Aryaman Kamat: event coordination and guest experience. Volunteered at weekly events for 150 to 200 guests, 18 months as a shift supervisor, Smart Serve certified. Relocating to Toronto.',
    scripts: ['floor.js'],
    body: `<section class="hero">
  <div class="wrap">
    <div class="pitch">
      ${portrait.src ? `<img class="portrait" src="${esc(portrait.src)}" alt="${esc(portrait.alt)}" width="${portrait.w}" height="${portrait.h}">` : spot(draft, 'Your portrait')}
      <h1>I’m Aryaman. I help event nights run well, from doors open to last guest out.</h1>
      <p>Event coordination and guest experience. I volunteered at weekly events for 150 to 200 guests and spent 18 months supervising busy restaurant shifts. I’m relocating to Toronto and open to all of Ontario.</p>
      <div class="actions">
        <a class="btn" href="resume.html">See my resume</a>
        <a class="btn line" href="sample-event-plan.html">Try the event planner</a>
      </div>
    </div>
    <div class="night" role="group" aria-label="A Thursday night, shown as a floor plan">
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
    <div><dt>guests at each weekly event</dt><dd>150 to 200</dd></div>
    <div><dt>event areas I worked in</dt><dd>4</dd></div>
    <div><dt>supervising restaurant shifts</dt><dd>18 months</dd></div>
    <div><dt>Smart Serve valid until</dt><dd>Sep 2029</dd></div>
  </dl>
</section>

<section id="thursdays" class="case">
  <div class="wrap">
    <h2>Four jobs, one Thursday night</h2>
    <p class="lead">Lambton College ran a themed student event every Thursday. I volunteered from September 2024 to June 2026, while studying full-time and working part-time. I learned all four jobs so I could cover whichever one was short.</p>
    <ol class="flow">
${each(jobs, (j) => `      <li><span>${esc(j.stage)}</span><h3>${esc(j.title)}</h3><p>${esc(j.detail)}</p></li>`)}
    </ol>
  </div>
  ${gallery(photos, draft)}
</section>

<section class="plan-ad">
  <div class="wrap">
    <div>
      <h2>Change the ticket count. Watch the plan change.</h2>
      <p>This is a working event planner. Set the tickets, start time and prices, and it works out the turnout, staffing, budget, floor plan and run sheet. The event is made up, but the thinking is the same: plan the night before it happens.</p>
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

<section id="experience" class="wrap">
  <h2>Events and hospitality experience</h2>
${each(experience.filter((e) => e.group === 'events'), role)}
  <p class="now">I currently work full-time as a Team Member at Tim Hortons in Sarnia.</p>
</section>

${quotes(references, draft)}

<section class="it">
  <div class="wrap">
    <h2>What my IT training adds to an event team</h2>
    <p class="lead">I trained in IT and chose events. The habits came with me.</p>
    <table>
      <thead><tr><th scope="col">What I learned in IT</th><th scope="col">How it helps at an event</th></tr></thead>
      <tbody>
${each(transfer, (t) => `        <tr><td>${esc(t.it)}</td><td>${esc(t.event)}</td></tr>`)}
      </tbody>
    </table>
    <a class="btn line" href="about.html#it">See my IT background</a>
  </div>
</section>

<section class="wrap ready">
  <h2>Certified and ready to work in Ontario</h2>
  <ul>
${each(certificates.filter((c) => c.group === 'event'), (c) => `    <li><strong>${esc(c.name)}</strong> ${esc(c.use)}${c.expires ? `, valid until ${esc(c.expires)}` : ''}</li>`)}
  </ul>
  <a class="more" href="certifications.html">All certificates, with links to verify</a>
</section>`,
  });
};
