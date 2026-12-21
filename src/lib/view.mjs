// Draws the dashboard as HTML strings, so the page is complete before any script
// loads and the browser redraws it with the same code.
import { summarize, runChecks, toDay, SEATS } from './venue.mjs';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
const int = (n) => n.toLocaleString('en-US');
export const fmt = (day, o) => new Date(day * 86400000).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', ...o });
const pct = (a, b) => Math.round((a / b - 1) * 100);
const versus = (p) => (p === 0 ? 'Even with last season' : `${Math.abs(p)}% ${p > 0 ? 'ahead of' : 'behind'} last season`);

export function chart(s, width, { measure = 'revenue', compare = true, pins = [] } = {}) {
  const val = (p) => (measure === 'tickets' ? p.tickets : p.value);
  const w = Math.max(280, Math.round(width));
  const small = w < 560;
  const h = small ? 270 : 340;
  const m = { l: 60, r: small ? 14 : 24, t: 34, b: 30 };
  const top = Math.max(val(s.line.at(-1)), val(s.lineBefore.at(-1)), 1);
  const step = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 25000, 50000, 100000].find((n) => top / n <= 6) || 200000;
  const max = Math.ceil(top / step) * step;
  const x = (d) => m.l + ((d - s.start) / (s.end - s.start)) * (w - m.l - m.r);
  const y = (v) => h - m.b - (v / max) * (h - m.t - m.b);
  const path = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.day).toFixed(1)} ${y(val(p)).toFixed(1)}`).join('');
  let out = '';
  for (let v = 0; v <= max; v += step) {
    out += `<line x1="${m.l}" x2="${w - m.r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="grid"/><text x="${m.l - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${measure === 'tickets' ? int(v) : v ? `$${v / 1000}K` : '$0'}</text>`;
  }
  for (const iso of ['2026-06-01', '2026-08-01', '2026-10-01', '2026-12-01', '2027-02-01']) {
    out += `<text x="${x(toDay(iso)).toFixed(1)}" y="${h - 8}" text-anchor="middle">${fmt(toDay(iso), { day: undefined })}</text>`;
  }
  const last = s.line.at(-1);
  const endB = s.lineBefore.at(-1);
  out += `${compare ? `<path d="${path(s.lineBefore)}" class="before"/>` : ''}<path d="${path(s.line)}" class="now"/>`;
  out += `<circle cx="${x(last.day)}" cy="${y(val(last))}" r="5" class="dot"/>`;
  out += `<text x="${x(last.day) - 12}" y="${y(val(last)) - 10}" text-anchor="end" class="lab">This season</text>`;
  if (compare) out += `<text x="${x(endB.day)}" y="${y(val(endB)) - 12}" text-anchor="end" class="lab2">Last season</text>`;
  pins.filter((p) => p.day >= s.start && p.day <= s.asOf).forEach((p) => {
    const near = s.line.reduce((a, b) => (Math.abs(b.day - p.day) < Math.abs(a.day - p.day) ? b : a));
    const top2 = Math.max(m.t, y(val(near)) - 44);
    out += `<g class="pin"><line x1="${x(p.day).toFixed(1)}" x2="${x(p.day).toFixed(1)}" y1="${top2 + 11}" y2="${y(val(near)).toFixed(1)}"/><circle cx="${x(p.day).toFixed(1)}" cy="${top2}" r="11"/><text x="${x(p.day).toFixed(1)}" y="${top2 + 4.5}" text-anchor="middle">${pins.indexOf(p) + 1}</text></g>`;
  });
  out += `<g class="hover" visibility="hidden"><line y1="${m.t - 10}" y2="${h - m.b}" class="cross"/><circle r="4.5" class="dot"/><circle r="4.5" class="dot2"/></g>`;
  return { svg: out, w, h, x, y, val };
}

export function kpis(s) {
  const cards = [
    ['Revenue', money(s.revenue), versus(pct(s.revenue, s.revenueBefore))],
    ['Tickets sold', int(s.tickets), versus(pct(s.tickets, s.ticketsBefore))],
    ['Average price', '$' + (s.revenue / s.tickets).toFixed(2), `$${(s.revenueBefore / s.ticketsBefore).toFixed(2)} at this point last season`],
  ];
  return cards.map(([k, v, d]) => `<div><dt>${k}</dt><dd class="num">${v}</dd><dd class="d">${d}</dd></div>`).join('');
}

export function headline(s, genre, measure = 'revenue') {
  const p = pct(s[measure], s[`${measure}Before`]);
  const word = measure === 'tickets' ? 'ticket sales' : 'revenue';
  const what = genre === 'All' ? word[0].toUpperCase() + word.slice(1) : `${genre} ${word}`;
  const is = measure === 'tickets' ? 'are' : 'is';
  return p === 0 ? `${what} ${is} even with last season` : `${what} ${is} ${Math.abs(p)}% ${p > 0 ? 'ahead of' : 'behind'} last season`;
}

export function upcoming(s, { sort = 'date', only = 'all', notes = [] } = {}) {
  const gapOf = (x) => x.sold - x.typical;
  const rows = s.shows.filter((x) => x.daysOut > 0 && (only === 'all' || gapOf(x) < 0));
  if (sort === 'behind') rows.sort((a, b) => gapOf(a) - gapOf(b));
  return rows.map((x) => {
    const gap = gapOf(x);
    const said = notes.filter((n) => n.on === x.id).map((n) => `<span class="said">${esc(n.text)} <small>${esc(n.who)}</small></span>`).join('');
    const word = gap === 0 ? 'On pace' : `${Math.abs(gap)} ${gap > 0 ? 'ahead' : 'behind'}`;
    return `<tr><th scope="row">${esc(x.title)}<small>${x.genre}, ${fmt(toDay(x.date))}, ${x.daysOut} days out</small>${said}</th>
<td class="bar"><span class="track"><i style="width:${Math.min(100, (x.sold / SEATS) * 100).toFixed(1)}%"></i><b style="left:${((x.typical / SEATS) * 100).toFixed(1)}%"></b></span></td>
<td class="num">${x.sold} sold</td><td class="num gap">${word}</td></tr>`;
  }).join('');
}

export function finished(s) {
  return s.shows.filter((x) => x.daysOut <= 0).map((x) => `<tr><th scope="row">${esc(x.title)}</th><td>${x.genre}</td><td>${fmt(toDay(x.date))}</td><td class="num">${x.sold} of ${SEATS}</td><td class="num">${money(x.revenue)}</td></tr>`).join('');
}

export function lineTable(s, measure = 'revenue') {
  const show = (p) => (measure === 'tickets' ? int(p.tickets) : money(p.value));
  const now = new Map(s.line.map((p) => [p.day, p]));
  return s.lineBefore.filter((p, i, a) => i % 4 === 0 || p.day === s.asOf || i === a.length - 1).map((p) => `<tr><th scope="row">${fmt(p.day, { year: 'numeric' })}</th><td class="num">${now.has(p.day) ? show(now.get(p.day)) : 'Not yet'}</td><td class="num">${show(p)}</td></tr>`).join('');
}

export function checks(data) {
  const list = runChecks(data);
  const bad = list.filter((c) => !c.ok).length;
  return {
    bad,
    title: bad ? `Failed ${bad} of ${list.length} Checks` : `Passed All ${list.length} Checks`,
    html: list.map((c) => `<li class="${c.ok ? 'ok' : 'bad'}"><strong>${c.ok ? 'Passed' : 'Failed'}</strong><span>${c.name}<small class="num">${c.detail}</small></span></li>`).join(''),
  };
}
export { summarize };
