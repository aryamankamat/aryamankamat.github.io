// Planning maths only. Nothing in here touches the page, so it can be tested in Node.

export const DEFAULTS = {
  tickets: 180,
  entry: 'paid',
  bar: 'beer',
  capacity: 220,
  doors: '19:00',
  hours: 4,
  food: 14,
  wage: 22,
  guard: 35,
  venue: 1500,
  sound: 700,
  decor: 450,
  contingency: 10,
};

export const LIMITS = {
  tickets: [30, 500],
  capacity: [30, 1000],
  hours: [2, 8],
  food: [0, 200],
  wage: [0, 100],
  guard: [0, 150],
  venue: [0, 50000],
  sound: [0, 50000],
  decor: [0, 50000],
  contingency: [0, 30],
};

const NO_SHOW = { paid: 0.17, free: 0.28 };
const GUESTS_PER_BARTENDER = { beer: 75, full: 50 };
const RUSH_SHARE = 0.6;
const RUSH_MINUTES = 30;
const SCANS_PER_MINUTE = 5;
const MIN_WAGE = 17.95; // Ontario, Oct 2026 to Sep 2027
const SETUP_HOURS = 3;
const PACKDOWN_HOURS = 1;

// Shown on the page. Update these together with the constants above.
export const RULES = [
  {
    rule: '17% of paid guests and 28% of free RSVPs don’t show up',
    why: 'Median no-show rates from event check-in data.',
    source: 'PheedLoop, Event Data Lab',
    url: 'https://pheedloop.com/blog/event-data-lab-report-5',
  },
  {
    rule: 'One lane scans 5 tickets a minute',
    why: 'QR scanning can go faster, but phones die and screenshots fail. Each lane gets a second person to check ID.',
    source: 'Tickera, check-in guide',
    url: 'https://blog.tickera.com/?p=4887',
  },
  {
    rule: 'One bartender for 75 guests, or 50 with a full bar',
    why: 'Mixed drinks take longer to make.',
    source: 'Liveforce, event staffing guide',
    url: 'https://liveforce.co/blog/how-many-staff-for-an-event/',
  },
  {
    rule: 'Never fewer than two bartenders',
    why: 'Oakville, for example, asks for at least two Smart Serve certified bartenders at permit events. Other cities set their own rules.',
    source: 'Town of Oakville, event guidelines',
    url: 'https://oakville.ca/community-events/events/event-planning/event-planning-guidelines/',
  },
  {
    rule: 'One host for 50 guests at a buffet',
    why: 'The guide gives one for 35 to 50. Hosts also clear tables and answer questions.',
    source: 'FAUR, staffing ratios',
    url: 'https://intercom.help/faur-event-staffing-inc/en/articles/12861252-staffing-ratios-for-hospitality-quick-reference-guide',
  },
  {
    rule: 'One security guard for 100 guests',
    why: 'A starting point for concerts. The venue or the permit may ask for more.',
    source: 'Qwick, staffing by event type',
    url: 'https://www.qwick.com/blog/staffing-solutions-for-different-events/',
  },
  {
    rule: 'Pay can’t go below $17.95 an hour',
    why: 'Ontario’s general minimum wage from October 1, 2026. The sample uses $22.',
    source: 'Government of Ontario',
    url: 'https://www.ontario.ca/page/minimum-wage-increase',
  },
  {
    rule: '60% of guests arrive in the first 30 minutes, and 10% is held back for surprises',
    why: 'These two are my own starting points, not published figures. I would replace them with the venue’s past door counts and the client’s budget rules.',
  },
];

export function clean(input = {}) {
  const plan = { ...DEFAULTS };
  for (const [name, [min, max]] of Object.entries(LIMITS)) {
    if (input[name] === undefined || String(input[name]).trim() === '') continue;
    const value = Number(input[name]);
    if (Number.isFinite(value)) plan[name] = Math.min(max, Math.max(min, value));
  }
  plan.tickets = Math.round(plan.tickets);
  plan.capacity = Math.round(plan.capacity);
  if (Object.hasOwn(NO_SHOW, input.entry ?? '')) plan.entry = input.entry;
  if (Object.hasOwn(GUESTS_PER_BARTENDER, input.bar ?? '')) plan.bar = input.bar;
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(input.doors ?? '')) plan.doors = input.doors;
  return plan;
}

export const expectedGuests = (plan) => Math.round(plan.tickets * (1 - NO_SHOW[plan.entry]));

export function staffing(plan) {
  const guests = expectedGuests(plan);
  const perMinute = (guests * RUSH_SHARE) / RUSH_MINUTES;
  const lanes = Math.ceil(perMinute / SCANS_PER_MINUTE);
  return {
    lead: 1,
    door: lanes * 2,
    bar: Math.max(2, Math.ceil(guests / GUESTS_PER_BARTENDER[plan.bar])),
    hosts: Math.ceil(guests / 50),
    runner: 1,
    security: Math.ceil(guests / 100),
  };
}

export const headcount = (staff) => Object.values(staff).reduce((a, b) => a + b, 0);

export function warnings(plan) {
  const list = [];
  const inside = plan.tickets + headcount(staffing(plan));
  if (inside > plan.capacity) {
    list.push(`If every ticket holder comes, there are ${inside} people with staff. That is over the venue’s capacity of ${plan.capacity}.`);
  }
  if (plan.wage < MIN_WAGE) list.push(`$${plan.wage} an hour is below Ontario’s minimum wage of $${MIN_WAGE}.`);
  return list;
}

export function budget(plan) {
  const guests = expectedGuests(plan);
  const staff = staffing(plan);
  const team = headcount(staff) - staff.security;
  const shift = plan.hours + SETUP_HOURS + PACKDOWN_HOURS;
  const lines = [
    { label: 'Venue hire', how: 'Flat fee', amount: plan.venue },
    { label: 'Food', how: `${guests} guests × $${plan.food}`, amount: guests * plan.food },
    { label: 'Staff', how: `${team} people × ${shift} h × $${plan.wage}`, amount: team * shift * plan.wage },
    { label: 'Security', how: `${staff.security} × ${plan.hours + 1} h × $${plan.guard}`, amount: staff.security * (plan.hours + 1) * plan.guard },
    { label: 'Sound and DJ', how: 'Flat fee', amount: plan.sound },
    { label: 'Decor and signs', how: 'Flat fee', amount: plan.decor },
  ];
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const contingency = Math.round((subtotal * plan.contingency) / 100);
  return { lines, subtotal, contingency, total: subtotal + contingency, perGuest: (subtotal + contingency) / guests };
}

export function addMinutes(time, minutes) {
  const [h, m] = time.split(':').map(Number);
  const total = (h * 60 + m + minutes + 2880) % 1440;
  return [Math.floor(total / 60), total % 60].map((n) => String(n).padStart(2, '0')).join(':');
}

// Same columns as most run of show templates: time, length, cue, owner, place, notes.
export function runSheet(plan) {
  const guests = expectedGuests(plan);
  const staff = staffing(plan);
  const end = plan.hours * 60;
  const rows = [
    [-180, 30, 'Venue access and safety walk', 'Lead', 'Whole venue', 'Exits, accessible route, first aid kit and power.'],
    [-150, 60, 'Load-in', 'Runner', 'Loading door', 'Sound first, then decor and signs.'],
    [-90, 45, 'Bar and food set-up', 'Bar team', 'Bar', 'Count opening stock and write it down.'],
    [-60, 15, 'Sound check', 'DJ', 'Stage', 'Finish before the briefing.'],
    [-45, 20, 'Team briefing', 'Lead', 'Main floor', 'Roles, phone numbers and who to call if something goes wrong.'],
    [-15, 15, 'Everyone in position', 'Lead', 'Whole venue', `${staff.door} at the door, ${staff.bar} at the bar, ${staff.hosts} on the floor. Test the ticket scanners.`],
    [0, 30, 'Doors open', 'Door team', 'Entrance', `About ${Math.round(guests * RUSH_SHARE)} guests in the first ${RUSH_MINUTES} minutes. Backup: printed guest list.`],
    [30, 5, 'Welcome', 'Lead', 'Stage', 'Washrooms, food time and who to ask for help.'],
    [60, 60, 'Food service', 'Hosts', 'Food tables', 'Keep the food line away from the bar line.'],
    [end / 2, 10, 'Mid-event check', 'Runner', 'Bar and stock', 'Recount stock, check washrooms, get the door count.'],
    [end - 45, 15, 'Last call', 'Bar team', 'Bar', 'Offer water and ride information.'],
    [end, 20, 'Music off, guests leave', 'Hosts', 'Exit', 'Lost property goes to the lead.'],
    [end + 20, 30, 'Pack-down', 'All', 'Whole venue', 'Final stock count. Photograph the empty room.'],
    [end + 50, 10, 'Debrief', 'Lead', 'Main floor', 'What worked, what to change. Notes go out the next day.'],
  ];
  rows.sort((a, b) => a[0] - b[0]);
  return rows.map(([offset, minutes, cue, owner, place, note]) => ({
    offset, minutes, cue, owner, place, note, time: addMinutes(plan.doors, offset),
  }));
}

// A leading = + - or @ would run as a formula in Excel
function csvCell(value) {
  const text = String(value).replace(/^[=+\-@]/, "'$&");
  return `"${text.replaceAll('"', '""')}"`;
}

export function toCsv(plan, done = new Set()) {
  const rows = [['Time', 'Minutes', 'Cue', 'Owner', 'Place', 'Notes', 'Done']];
  for (const r of runSheet(plan)) rows.push([r.time, r.minutes, r.cue, r.owner, r.place, r.note, done.has(r.cue) ? 'Yes' : '']);
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
}
