import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, clean, expectedGuests, staffing, headcount, warnings, budget, addMinutes, runSheet, toCsv } from '../assets/js/planner-core.js';

test('bad input is ignored or limited', () => {
  assert.deepEqual(clean({ tickets: 'abc', doors: '99:99', venue: '', entry: 'toString' }), DEFAULTS);
  assert.equal(clean({ tickets: 99999 }).tickets, 500);
  assert.equal(clean({ tickets: -5 }).tickets, 30);
});

test('180 paid tickets', () => {
  const plan = clean();
  assert.equal(expectedGuests(plan), 149);
  assert.deepEqual(staffing(plan), { lead: 1, door: 2, bar: 2, hosts: 3, runner: 1, security: 2 });
});

test('a full bar needs more bartenders, and there are always at least two', () => {
  assert.equal(staffing(clean({ bar: 'full' })).bar, 3);
  assert.equal(staffing(clean({ tickets: 30 })).bar, 2);
});

test('staff never drops as tickets go up', () => {
  let before = 0;
  for (let tickets = 30; tickets <= 500; tickets += 5) {
    const now = headcount(staffing(clean({ tickets })));
    assert.ok(now >= before);
    before = now;
  }
});

test('budget adds up', () => {
  const b = budget(clean());
  // venue, food 149 x 14, staff 9 x 8 x 22, security 2 x 5 x 35, sound, decor
  assert.equal(b.subtotal, 1500 + 2086 + 1584 + 350 + 700 + 450);
  assert.equal(b.total, 6670 + 667);
});

test('warns about capacity and minimum wage', () => {
  assert.equal(warnings(clean()).length, 0);
  assert.equal(warnings(clean({ capacity: 150 })).length, 1);
  assert.equal(warnings(clean({ wage: 15 })).length, 1);
});

test('times wrap past midnight', () => {
  assert.equal(addMinutes('23:30', 45), '00:15');
  assert.equal(addMinutes('01:00', -180), '22:00');
});

test('run sheet stays in order for short and long events', () => {
  for (const hours of [2, 4, 8]) {
    const offsets = runSheet(clean({ hours })).map((r) => r.offset);
    assert.deepEqual(offsets, offsets.toSorted((a, b) => a - b));
  }
});

test('CSV has a header and one row per cue', () => {
  const csv = toCsv(clean(), new Set(['Doors open'])).split('\r\n');
  assert.equal(csv.length, 15);
  assert.match(csv.find((row) => row.includes('Doors open')), /"Yes"$/);
});
