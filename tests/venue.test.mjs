import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRows, buildHall, summarize, runChecks, FAULTS, SEATS, GENRES } from '../src/lib/venue.mjs';
import { BLOCKS, EXAMPLE, NOTES, REQUESTS, VIEWS, board, cost, decode, encode, measureOf, validate } from '../src/lib/report.mjs';

const data = buildRows();

test('the data is the same every time', () => assert.deepEqual(buildRows(), data));
test('the hall has as many seats as the shows sell against', () => assert.equal(buildHall().length, SEATS));
test('every check passes on clean data', () => {
  for (const c of runChecks(data)) assert.ok(c.ok, `${c.name}: ${c.detail}`);
});
for (const [key, fault] of Object.entries(FAULTS)) {
  test(`checks catch: ${key}`, () => assert.ok(runChecks(fault.apply(data)).some((c) => !c.ok)));
}
test('every check can fail', () => {
  const hit = new Set();
  for (const f of Object.values(FAULTS)) runChecks(f.apply(data)).forEach((c) => c.ok || hit.add(c.name));
  assert.deepEqual(runChecks(data).filter((c) => !hit.has(c.name)), []);
});
test('a sale for an unknown show fails a check without breaking the page', () => {
  const bad = { ...data, sales: [...data.sales, { ...data.sales[0], show: 'X99' }] };
  assert.ok(runChecks(bad).some((c) => !c.ok));
});
test('a fault never changes the original rows', () => {
  Object.values(FAULTS).forEach((f) => f.apply(data));
  assert.deepEqual(buildRows(), data);
});
test('every genre has shows and no NaN', () => {
  for (const g of ['All', ...GENRES]) {
    const s = summarize(data, g);
    assert.ok(s.shows.length > 0 && s.tickets > 0 && s.revenueBefore > 0);
    assert.ok(s.shows.every((x) => Number.isFinite(x.sold) && x.sold <= SEATS));
  }
});

const { shows } = data;
test('built-in views and example requests are valid, except the one meant to be refused', () => {
  for (const v of VIEWS) assert.deepEqual(validate(v, shows), { ok: true, problems: [], spec: v });
  assert.deepEqual(REQUESTS.map((r) => validate(r.spec, shows).ok), [true, true, true, false]);
});
test('a layout survives the trip through a link', () => {
  const v = { ...VIEWS[0], name: 'Café & <b>Olé</b>' };
  assert.deepEqual(decode(encode(v)), v);
  assert.equal(decode('not a layout!'), null);
});
test('a bad layout is refused, never drawn', () => {
  const bad = [null, 7, {}, { blocks: [] }, { blocks: [{ type: 'constructor' }] }, { blocks: [{ type: 'kpis' }, { type: 'kpis' }] },
    { genre: 'Opera', blocks: [{ type: 'kpis' }] }, { blocks: [{ type: 'chart', measure: '<img>' }] }, { blocks: [{ type: 'seats', show: 'A01' }] }, { blocks: [null] }];
  for (const b of bad) assert.equal(validate(b, shows).ok, false, JSON.stringify(b));
});
test('every block draws in every genre, and notes are escaped', () => {
  const notes = [...NOTES, { on: 'B08', who: '<i>x</i>', text: '<img src=x onerror=alert(1)>' }];
  for (const genre of ['All', ...GENRES]) for (const type of Object.keys(BLOCKS)) for (const edit of [true, false]) {
    const { spec } = validate({ genre, blocks: [{ type }] }, shows);
    const html = board(spec, { data, notes, width: 900, edit });
    assert.ok(html.length > 60 && !/NaN|undefined|<img|<i>x/.test(html), `${genre} ${type}`);
  }
});
test('changing the layout never changes a number', () => {
  const total = `$${summarize(data).revenue.toLocaleString('en-US')}`;
  for (const v of VIEWS) assert.ok(board({ ...v, blocks: [{ type: 'kpis' }] }, { data, notes: [], width: 900 }).includes(total));
});
test('a tickets-only report shows no dollars', () => {
  const { spec } = REQUESTS[2];
  assert.equal(measureOf(spec), 'tickets');
  assert.ok(!board(spec, { data, notes: [], width: 900 }).includes('$'));
});
test('the cost comparison adds up, and can go either way', () => {
  assert.deepEqual(cost(EXAMPLE), { seats: 1400, app: 450, saved: 950, seatsEach: 28, appEach: 9 });
  assert.equal(cost({ ...EXAMPLE, capacity: 263 }).seats, 1663);
  assert.ok(cost({ ...EXAMPLE, people: 10, readers: 10 }).saved < 0);
  assert.equal(cost({ ...EXAMPLE, people: 10 }).appEach, 9);
  assert.equal(cost({ ...EXAMPLE, price: 4 }).saved, -50);
  assert.equal(cost({ ...EXAMPLE, people: 10, readers: 10, price: 14 }).saved, -310);
  assert.equal(cost({ ...EXAMPLE, readers: 0 }).seatsEach, null);
});
