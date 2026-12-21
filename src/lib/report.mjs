// A report here is a short description: a genre and a list of blocks. People
// change it with the controls, save it, or share it in a link, and an AI can write
// one from a sentence. Whoever wrote it, `validate` checks it before it's drawn,
// and every number still comes from `summarize`.
import { GENRES, SEATS, AS_OF, buildHall, summarize, toDay } from './venue.mjs';
import { chart, esc, finished, fmt, kpis, lineTable, money, upcoming } from './view.mjs';

export const BLOCKS = {
  kpis: { label: 'Key Numbers', options: {} },
  chart: { label: 'Season Chart', options: { measure: ['revenue', 'tickets'], compare: ['yes', 'no'] } },
  upcoming: { label: 'Upcoming Shows', options: { sort: ['date', 'behind'], only: ['all', 'behind'] } },
  genres: { label: 'Genre Comparison', options: { measure: ['revenue', 'tickets'] } },
  seats: { label: 'Seat Map', options: { show: 'a show this season' } },
  notes: { label: 'Notes', options: {} },
  finished: { label: 'Finished Shows', options: {} },
};
export const OPTION_LABELS = {
  measure: ['Measure', { revenue: 'Revenue', tickets: 'Tickets' }],
  compare: ['Last season', { yes: 'Show it', no: 'Hide it' }],
  sort: ['Order', { date: 'By date', behind: 'Furthest behind first' }],
  only: ['Shows', { all: 'All of them', behind: 'Only those behind' }],
  show: ['Show', {}],
};

export const VIEWS = [
  { name: 'Morning Check', genre: 'All', blocks: [{ type: 'kpis' }, { type: 'chart', measure: 'revenue', compare: 'yes' }, { type: 'upcoming', sort: 'date', only: 'all' }] },
  { name: 'Marketing', genre: 'All', blocks: [{ type: 'upcoming', sort: 'behind', only: 'all' }, { type: 'genres', measure: 'tickets' }, { type: 'notes' }] },
  { name: 'Front of House', genre: 'All', blocks: [{ type: 'seats', show: 'B08' }, { type: 'notes' }, { type: 'upcoming', sort: 'date', only: 'all' }] },
];

/** Example requests, with the layout an AI wrote for each. The last one is refused. */
export const REQUESTS = [
  { ask: 'Which shows are behind? Put the notes with them.', spec: { name: 'Shows Behind', genre: 'All', blocks: [{ type: 'upcoming', sort: 'behind', only: 'behind' }, { type: 'notes' }] } },
  { ask: 'How full is New Year Brass, and how is music doing?', spec: { name: 'New Year Brass', genre: 'Music', blocks: [{ type: 'seats', show: 'B08' }, { type: 'chart', measure: 'revenue', compare: 'yes' }] } },
  { ask: 'Tickets only, no dollars, split by genre.', spec: { name: 'Tickets by Genre', genre: 'All', blocks: [{ type: 'genres', measure: 'tickets' }, { type: 'chart', measure: 'tickets', compare: 'yes' }] } },
  { ask: 'Give me every buyer’s email address.', spec: { name: 'Buyer Emails', genre: 'All', blocks: [{ type: 'buyer_emails' }] } },
];

export const NOTES = [
  { on: 'B10', who: 'Marketing', text: 'Ads for this one start January 4.' },
  { on: '2026-10-03', who: 'Box Office', text: 'Opening night for The Paper Lighthouse.' },
];

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/** Returns a clean copy and a list of problems. Only a layout with no problems gets drawn. */
export function validate(raw, shows) {
  const problems = [];
  if (!raw || typeof raw !== 'object') return { ok: false, problems: ['This isn’t a report layout.'], spec: null };
  const genre = raw.genre ?? 'All';
  if (genre !== 'All' && !GENRES.includes(genre)) problems.push(`There is no genre called ${String(genre).slice(0, 40)}.`);
  const list = Array.isArray(raw.blocks) ? raw.blocks.slice(0, 20) : [];
  if (!list.length) problems.push('The layout has no blocks.');
  const seen = new Set();
  const blocks = [];
  for (const b of list) {
    const type = String(b?.type).slice(0, 40);
    if (!own(BLOCKS, type)) { problems.push(`There is no block called ${type}.`); continue; }
    if (seen.has(type)) { problems.push(`${BLOCKS[type].label} is in there twice.`); continue; }
    seen.add(type);
    const clean = { type };
    for (const [key, allowed] of Object.entries(BLOCKS[type].options)) {
      const choices = key === 'show' ? shows.filter((s) => s.season === '2026-27').map((s) => s.id) : allowed;
      const value = b[key] ?? choices[0];
      if (choices.includes(value)) clean[key] = value;
      else problems.push(`${BLOCKS[type].label} can’t use ${key}: ${String(value).slice(0, 40)}.`);
    }
    blocks.push(clean);
  }
  const name = String(raw.name || 'Shared View').slice(0, 30);
  return { ok: !problems.length, problems, spec: { name, genre, blocks } };
}

/** The layout as text that is safe in a link, and back again. */
export const encode = (spec) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(spec)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function decode(text) {
  try {
    const bytes = Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch { return null; }
}

const hall = buildHall();
export function seatMap(sold) {
  return `<svg class="seats" viewBox="-14 -44 1028 552" aria-hidden="true"><path d="M330 -34H670L640 34Q500 74 360 34Z" class="stage"/><text x="500" y="18" text-anchor="middle">Stage</text>${hall.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="7.6"${i < sold ? ' class="s"' : ''}/>`).join('')}</svg>`;
}

const isDay = (on) => /^\d{4}-\d\d-\d\d$/.test(on);

function body(b, ctx) {
  const { data, s, notes, width } = ctx;
  if (b.type === 'kpis') return `<dl class="kpis">${kpis(s)}</dl>`;
  if (b.type === 'chart') {
    const pins = notes.filter((n) => isDay(n.on)).sort((x, y) => x.on.localeCompare(y.on)).map((n) => ({ ...n, day: toDay(n.on) }));
    const c = chart(s, width, { measure: b.measure, compare: b.compare === 'yes', pins });
    const list = pins.length ? `<ol class="pins">${pins.map((p) => `<li>${fmt(p.day)}: ${esc(p.text)} <small>${esc(p.who)}</small></li>`).join('')}</ol>` : '';
    return `<div class="plot"><svg id="chart" viewBox="0 0 ${c.w} ${c.h}" role="img" aria-labelledby="t-chart">${c.svg}</svg><div id="tip" class="tip num" hidden></div></div>${list}
<details><summary>Show the Chart as a Table</summary><div class="scroll"><table><thead><tr><th scope="col">Date</th><th scope="col">This season</th><th scope="col">Last season</th></tr></thead><tbody>${lineTable(s, b.measure)}</tbody></table></div></details>`;
  }
  if (b.type === 'upcoming') {
    const rows = upcoming(s, { sort: b.sort, only: b.only, notes });
    if (!rows) return '<p class="soft">No upcoming shows are behind their usual pace.</p>';
    return `<p class="soft">Seats sold out of ${SEATS}. The upright mark is what last season’s shows in the same genre had sold with this many days to go.</p>
<table class="shows"><thead class="vh"><tr><th scope="col">Show</th><th scope="col">Share of seats sold</th><th scope="col">Seats sold</th><th scope="col">Against the usual pace</th></tr></thead><tbody>${rows}</tbody></table>`;
  }
  if (b.type === 'genres') {
    const all = GENRES.map((g) => { const x = summarize(data, g); return { g, now: x[b.measure], before: x[`${b.measure}Before`] }; });
    const top = Math.max(...all.flatMap((x) => [x.now, x.before]), 1);
    const show = b.measure === 'revenue' ? money : (n) => n.toLocaleString('en-US');
    return `<p class="soft">All genres, through ${fmt(s.asOf)}. The upright mark is the same day last season.</p>
<table class="shows"><thead class="vh"><tr><th scope="col">Genre</th><th scope="col">Compared</th><th scope="col">This season</th><th scope="col">Last season</th></tr></thead><tbody>${all.map((x) => `<tr><th scope="row">${x.g}</th><td class="bar"><span class="track"><i style="width:${((x.now / top) * 100).toFixed(1)}%"></i><b style="left:${((x.before / top) * 100).toFixed(1)}%"></b></span></td><td class="num">${show(x.now)}</td><td class="num gap">${show(x.before)} then</td></tr>`).join('')}</tbody></table>`;
  }
  if (b.type === 'seats') {
    const show = data.shows.find((x) => x.id === b.show);
    const sold = data.sales.filter((r) => r.show === b.show).reduce((a, r) => a + r.tickets, 0);
    const out = toDay(show.date) - toDay(AS_OF);
    return `<p><strong>${esc(show.title)}</strong>, ${fmt(toDay(show.date))}. ${sold} of ${SEATS} seats sold${out > 0 ? `, ${out} days before the show` : ''}.</p>${seatMap(sold)}`;
  }
  if (b.type === 'notes') {
    if (!notes.length) return '<p class="soft">No notes yet. Press Add a Note to leave one.</p>';
    const where = (n) => (isDay(n.on) ? fmt(toDay(n.on)) : data.shows.find((x) => x.id === n.on)?.title || 'A show');
    return `<ul class="notes">${notes.map((n, i) => `<li><strong>${esc(where(n))}</strong><p>${esc(n.text)}</p><small>${esc(n.who)}</small> <button type="button" class="tiny" data-remove-note="${i}">Remove<span class="vh"> the note on ${esc(where(n))}</span></button></li>`).join('')}</ul>`;
  }
  return `<div class="scroll"><table><thead><tr><th scope="col">Show</th><th scope="col">Genre</th><th scope="col">Date</th><th scope="col">Sold</th><th scope="col">Revenue</th></tr></thead><tbody>${finished(s)}</tbody></table></div>`;
}

function tools(b, i, count, shows) {
  const label = BLOCKS[b.type].label;
  const btn = (act, text, off) => `<button type="button" class="tiny" id="${act}-${b.type}" data-act="${act}" data-i="${i}"${off ? ' disabled' : ''}>${text}<span class="vh"> ${label}</span></button>`;
  const pick = Object.entries(BLOCKS[b.type].options).map(([key, allowed]) => {
    const [name, words] = OPTION_LABELS[key];
    const choices = key === 'show' ? shows.filter((x) => x.season === '2026-27').map((x) => [x.id, x.title]) : allowed.map((v) => [v, words[v]]);
    return `<label>${name} <select id="${key}-${b.type}" data-opt="${key}" data-i="${i}">${choices.map(([v, t]) => `<option value="${v}"${b[key] === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  }).join('');
  return `<div class="tools">${pick}${btn('up', 'Move Up', i === 0)}${btn('down', 'Move Down', i === count - 1)}${btn('drop', 'Remove', count === 1)}</div>`;
}

/** A report with only tickets in it gets a headline about tickets. */
export const measureOf = (spec) => (spec.blocks.some((b) => b.measure === 'tickets') && !spec.blocks.some((b) => b.measure === 'revenue' || b.type === 'kpis' || b.type === 'finished') ? 'tickets' : 'revenue');

export function board(spec, ctx) {
  const s = summarize(ctx.data, spec.genre);
  return spec.blocks.map((b, i) => {
    const title = b.type === 'chart' ? `Total ${b.measure === 'revenue' ? 'Revenue' : 'Tickets'} Through the Season` : BLOCKS[b.type].label;
    return `<section class="block${ctx.edit ? ' editing' : ''}" aria-labelledby="t-${b.type}"><h3 id="t-${b.type}">${title}</h3>${ctx.edit ? tools(b, i, spec.blocks.length, ctx.data.shows) : ''}${body(b, { ...ctx, s })}</section>`;
  }).join('');
}

/** Monthly cost of paying per person against running a web app. Build time is not in it. */
// Microsoft's US list prices, checked 2026-12-21: Pro on the Power BI pricing page, Fabric
// capacity from the Azure retail price API (East US, $0.18 per capacity unit an hour,
// a one-year reservation $938 per unit a year). Never an employer's own prices.
export const PRICES = { pro: 14, f2: 263, f64: 8410, f64Reserved: 5003 };
// Starting values for the calculator. The counts, hosting, and hours are made up.
export const EXAMPLE = { price: PRICES.pro, capacity: 0, people: 100, readers: 50, hosting: 200, hours: 5, rate: 50 };
export function cost({ people, readers, hosting, hours, rate, price, capacity = 0 }) {
  const seats = people * price + capacity;
  const app = hosting + hours * rate;
  const used = Math.min(readers, people);
  return { seats, app, saved: seats - app, seatsEach: used ? seats / used : null, appEach: readers ? app / readers : null };
}
