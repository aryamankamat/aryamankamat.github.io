import { layout } from '../layout.js';
import { esc, each, newTab } from '../helpers.js';
import { DEFAULTS, LIMITS, RULES } from '../../assets/js/planner-core.js';

const number = (name, label, step, unit = '$') => {
  const [min, max] = LIMITS[name];
  return `<label for="${name}">${label}<span class="unit">${unit}<input id="${name}" name="${name}" type="number" min="${min}" max="${max}" step="${step}" value="${DEFAULTS[name]}"></span></label>`;
};

export default (content) =>
  layout(content, {
    file: 'sample-event-plan.html',
    title: 'Event Planner: Run Sheet, Staffing and Budget | Aryaman Kamat',
    description:
      'A working event planner. Enter tickets, venue capacity and start time to get a sample run sheet, staffing plan, event budget and floor plan.',
    scripts: ['planner.js'],
    cls: 'planner',
    body: `<section class="head">
  <div class="wrap">
    <h1>Plan an event in one minute</h1>
    <p class="lead">Change the tickets and the whole plan updates: turnout, staff, budget, floor plan and run sheet.</p>
    <p class="note"><strong>This is a sample.</strong> The event is made up and the prices are placeholders, not quotes. Most staffing rules come from published guides, linked at the bottom.</p>
  </div>
</section>
<noscript><p class="wrap">The planner needs JavaScript. The rest of the site works without it.</p></noscript>
<div class="wrap desk">
  <form id="planner" aria-label="Event details">
    <label for="tickets">Tickets <output id="tickets-out" for="tickets">${DEFAULTS.tickets}</output></label>
    <input id="tickets" name="tickets" type="range" min="${LIMITS.tickets[0]}" max="${LIMITS.tickets[1]}" step="5" value="${DEFAULTS.tickets}">
    <p id="quick" class="quick"></p>
    <label for="entry">Entry
      <select id="entry" name="entry"><option value="paid">Paid tickets</option><option value="free">Free RSVP</option></select>
    </label>
    <label for="bar">Bar
      <select id="bar" name="bar"><option value="beer">Beer and wine</option><option value="full">Full bar</option></select>
    </label>
    ${number('capacity', 'Venue capacity', 1, '')}
    <label for="doors">Doors open<input id="doors" name="doors" type="time" value="${DEFAULTS.doors}" required></label>
    <label for="hours">Length <output id="hours-out" for="hours">${DEFAULTS.hours} h</output></label>
    <input id="hours" name="hours" type="range" min="${LIMITS.hours[0]}" max="${LIMITS.hours[1]}" step="0.5" value="${DEFAULTS.hours}">
    <details>
      <summary>Change the prices</summary>
      ${number('food', 'Food per guest', 1)}
      ${number('wage', 'Staff per hour', 0.05)}
      ${number('guard', 'Security per hour', 0.5)}
      ${number('venue', 'Venue hire', 50)}
      ${number('sound', 'Sound and DJ', 50)}
      ${number('decor', 'Decor and signs', 50)}
      ${number('contingency', 'Contingency', 1, '%')}
    </details>
    <div class="actions">
      <button class="btn" type="button" id="share">Copy link to this plan</button>
      <button class="btn line" type="button" id="csv">Download run sheet</button>
      <button class="btn line" type="button" id="print">Print</button>
      <button class="text" type="button" id="reset">Start over</button>
    </div>
    <p id="status" role="status"></p>
  </form>
  <div class="results">
    <ul id="warnings" class="warnings" role="status"></ul>
    <section aria-labelledby="h-staff">
      <h2 id="h-staff">Expect <span id="expected"></span> guests, <span id="people"></span> on the team</h2>
      <dl id="staff" class="staff"></dl>
    </section>
    <section aria-labelledby="h-floor">
      <h2 id="h-floor">Floor plan</h2>
      <svg id="plot" viewBox="0 0 800 420" role="img" aria-labelledby="h-floor"></svg>
    </section>
    <section aria-labelledby="h-budget">
      <h2 id="h-budget">Budget: <span id="total"></span></h2>
      <p><span id="each"></span> per expected guest, before tax. Bar stock is not included.</p>
      <table class="budget"><tbody id="lines"></tbody></table>
    </section>
    <section aria-labelledby="h-run">
      <h2 id="h-run">Run sheet</h2>
      <p>Tick cues off as they happen. <strong id="progress"></strong></p>
      <ol id="cues" class="cues"></ol>
    </section>
    <section aria-labelledby="h-how">
      <h2 id="h-how">Where the numbers come from</h2>
      <dl class="rules">
${each(RULES, (r) => `        <div><dt>${esc(r.rule)}</dt><dd>${esc(r.why)} ${r.url ? newTab(r.url, esc(r.source)) : ''}</dd></div>`)}
      </dl>
      <p><strong>Always confirm with the venue:</strong> posted capacity, liquor licence or Special Occasion Permit, the city’s alcohol policy, insurance, first aid and the accessible route.</p>
    </section>
  </div>
</div>`,
  });
