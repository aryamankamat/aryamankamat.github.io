import { DEFAULTS, clean, expectedGuests, staffing, headcount, warnings, budget, runSheet, toCsv, addMinutes } from './planner-core.js';

const form = document.querySelector('#planner');
const $ = (id) => document.getElementById(id);
const money = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });

const STAFF = {
  lead: 'Event lead',
  door: 'Door: scan and ID',
  bar: 'Bar (Smart Serve)',
  hosts: 'Floor hosts',
  runner: 'Stock runner',
  security: 'Security',
};

let plan = clean();
const done = new Set();

function el(tag, text = '', attrs = {}) {
  const node = document.createElement(tag);
  node.textContent = text;
  for (const name in attrs) node.setAttribute(name, attrs[name]);
  return node;
}

function svg(tag, attrs, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  node.textContent = text;
  for (const name in attrs) node.setAttribute(name, attrs[name]);
  return node;
}

function showStaff(staff) {
  const rows = Object.keys(STAFF).map((key) => {
    const row = el('div');
    row.append(el('dt', STAFF[key]), el('dd', staff[key]));
    return row;
  });
  $('staff').replaceChildren(...rows);
  $('people').textContent = headcount(staff);
  $('expected').textContent = expectedGuests(plan);
  $('quick').textContent = `${expectedGuests(plan)} guests, ${headcount(staff)} on the team, ${money.format(budget(plan).total)}`;
}

function showBudget() {
  const result = budget(plan);
  const lines = [...result.lines, { label: 'Contingency', how: 'Held back for surprises', amount: result.contingency }];
  const largest = Math.max(...lines.map((line) => line.amount), 1);

  $('lines').replaceChildren(...lines.map((line) => {
    const row = el('tr');
    const label = el('th', line.label, { scope: 'row' });
    label.append(el('small', line.how));
    const bar = el('td', '', { class: 'bar' });
    const meter = el('meter', '', { max: largest, 'aria-label': `${line.label} compared with the largest cost` });
    meter.value = line.amount;
    bar.append(meter);
    row.append(label, bar, el('td', money.format(line.amount), { class: 'num' }));
    return row;
  }));
  $('total').textContent = money.format(result.total);
  $('each').textContent = money.format(result.perGuest);
}

function showProgress() {
  $('progress').textContent = `${done.size} of ${runSheet(plan).length} done.`;
}

function showRunSheet() {
  $('cues').replaceChildren(...runSheet(plan).map((r) => {
    const row = el('li', '', r.offset === 0 ? { class: 'doors' } : {});
    const tick = el('input', '', { type: 'checkbox', 'aria-label': `Done: ${r.cue}` });
    tick.checked = done.has(r.cue);
    tick.addEventListener('change', () => {
      if (tick.checked) done.add(r.cue);
      else done.delete(r.cue);
      showProgress();
    });
    const when = el('div');
    when.append(el('time', r.time, { datetime: r.time }), el('small', `${r.minutes} min`));
    const what = el('div');
    what.append(el('strong', r.cue), el('p', r.note));
    const who = el('div', '', { class: 'who' });
    who.append(el('strong', r.owner), el('small', r.place));
    row.append(tick, when, what, who);
    return row;
  }));
  showProgress();
}

function drawFloor(staff) {
  const guests = expectedGuests(plan);
  const lanes = staff.door / 2;
  const parts = [
    svg('title', {}, `Sample floor plan for ${guests} guests`),
    svg('rect', { x: 90, y: 20, width: 690, height: 380, class: 'room' }),
    svg('rect', { x: 640, y: 120, width: 110, height: 180, class: 'stage' }),
    svg('text', { x: 695, y: 215, 'text-anchor': 'middle', class: 'on' }, 'Stage'),
    svg('rect', { x: 560, y: 20, width: 220, height: 60, class: 'store' }),
    svg('text', { x: 670, y: 56, 'text-anchor': 'middle' }, 'Stock room'),
    svg('text', { x: 440, y: 352, 'text-anchor': 'middle' }, 'Food tables'),
    svg('rect', { x: 330, y: 362, width: 220, height: 22, class: 'table' }),
    svg('path', { d: 'M90 150V210', class: 'exit' }),
    svg('text', { x: 104, y: 136 }, 'Entrance'),
    svg('text', { x: 158, y: 185 }, lanes === 1 ? '1 ticket lane' : `${lanes} ticket lanes`),
    svg('text', { x: 380, y: 82, 'text-anchor': 'middle' }, `Bar: ${staff.bar} servers`),
  ];
  for (let i = 0; i < lanes; i++) parts.push(svg('path', { d: `M20 ${180 + (i - (lanes - 1) / 2) * 14}H150`, class: 'lane' }));

  const width = 300 / staff.bar;
  for (let i = 0; i < staff.bar; i++) parts.push(svg('rect', { x: 233 + i * width, y: 34, width: width - 6, height: 24, class: 'bar' }));

  // Golden angle spacing, the same pattern as sunflower seeds
  for (let i = 0; i < guests; i++) {
    const r = Math.sqrt((i + 0.5) / guests);
    const angle = i * 2.39996;
    parts.push(svg('circle', { cx: 455 + Math.cos(angle) * r * 158, cy: 215 + Math.sin(angle) * r * 108, r: 3.4, class: 'guest' }));
  }
  $('plot').replaceChildren(...parts);
}

function update() {
  plan = clean(Object.fromEntries(new FormData(form)));
  const staff = staffing(plan);
  $('tickets-out').textContent = plan.tickets;
  $('hours-out').textContent = `${plan.hours} h, ends ${addMinutes(plan.doors, plan.hours * 60)}`;
  $('warnings').replaceChildren(...warnings(plan).map((text) => el('li', text)));
  showStaff(staff);
  showBudget();
  showRunSheet();
  drawFloor(staff);
}

function fill(values) {
  for (const name in values) if (form.elements[name]) form.elements[name].value = values[name];
}

function shareUrl() {
  const url = new URL(location.pathname, location.origin);
  for (const name in plan) if (plan[name] !== DEFAULTS[name]) url.searchParams.set(name, plan[name]);
  return url.href;
}

form.addEventListener('input', update);
form.addEventListener('submit', (e) => e.preventDefault());

$('reset').addEventListener('click', () => {
  fill(DEFAULTS);
  done.clear();
  update();
  $('status').textContent = 'Back to the sample event.';
});

$('share').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shareUrl());
    $('status').textContent = 'Link copied.';
  } catch {
    $('status').textContent = `Copy this link: ${shareUrl()}`;
  }
});

$('csv').addEventListener('click', () => {
  // The BOM makes Excel read the file as UTF-8
  const url = URL.createObjectURL(new Blob(['\uFEFF', toCsv(plan, done)], { type: 'text/csv' }));
  el('a', '', { href: url, download: 'run-sheet.csv' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $('status').textContent = 'Run sheet downloaded.';
});

$('print').addEventListener('click', () => window.print());

fill(clean(Object.fromEntries(new URLSearchParams(location.search))));
update();
