// Sample data for the demo dashboard: a made-up venue, two made-up seasons.
// Everything is generated from one fixed seed, so every build and every visitor
// gets the same numbers. Nothing here comes from a real venue.

export const VENUE = 'Juniper Hall';
export const SEATS = 618;
export const AS_OF = '2026-12-18';
export const WINDOW = 120; // days before a show that tickets are on sale
export const GENRES = ['Music', 'Theater', 'Dance', 'Family'];

const DAY = 86400000;
export const toDay = (iso) => Math.round(Date.parse(iso + 'T00:00:00Z') / DAY);
export const toIso = (day) => new Date(day * DAY).toISOString().slice(0, 10);

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// [title, genre, date, price, share of seats it ends up selling, how late people buy]
const THIS_SEASON = [
  ['Lantern Street Quartet', 'Music', '2026-09-19', 38, 0.78, 2.1],
  ['The Paper Lighthouse', 'Theater', '2026-10-03', 46, 0.91, 1.7],
  ['Moth & Marigold', 'Family', '2026-10-17', 22, 0.97, 2.6],
  ['Salt Flat Revival', 'Music', '2026-10-30', 42, 0.88, 2.2],
  ['Undertow', 'Dance', '2026-11-14', 40, 0.64, 1.9],
  ['A Winter Almanac', 'Theater', '2026-11-28', 48, 0.94, 1.6],
  ['The Tin Reindeer', 'Family', '2026-12-12', 24, 1.0, 2.0],
  ['New Year Brass', 'Music', '2026-12-31', 52, 0.96, 1.7],
  ['The Understudies', 'Theater', '2027-01-16', 46, 0.9, 1.7],
  ['Glass Orchard', 'Dance', '2027-01-30', 40, 0.58, 2.0],
  ['Low Country Strings', 'Music', '2027-02-13', 38, 0.86, 1.8],
  ['Captain Button', 'Family', '2027-02-27', 22, 0.95, 1.9],
  ['Night Ferry', 'Theater', '2027-03-13', 48, 0.88, 1.6],
  ['Copper & Rain', 'Music', '2027-03-27', 44, 0.93, 1.4],
];
const LAST_SEASON = [
  ['Harbor Wind Trio', 'Music', '2025-09-20', 36, 0.72, 2.2],
  ["The Clockmaker's Wake", 'Theater', '2025-10-04', 44, 0.86, 1.8],
  ['Pocket Dragons', 'Family', '2025-10-18', 20, 0.93, 2.5],
  ['Dust Road Choir', 'Music', '2025-11-01', 40, 0.8, 2.2],
  ['Tidelines', 'Dance', '2025-11-15', 38, 0.69, 1.9],
  ['The Long Table', 'Theater', '2025-11-29', 46, 0.84, 1.7],
  ['Snowglobe', 'Family', '2025-12-13', 22, 0.98, 2.1],
  ['Midnight Horns', 'Music', '2025-12-31', 50, 0.9, 1.8],
  ['Second Balcony', 'Theater', '2026-01-17', 44, 0.82, 1.8],
  ['Fieldnotes', 'Dance', '2026-01-31', 38, 0.66, 1.9],
  ['Blue Hollow', 'Music', '2026-02-14', 36, 0.79, 1.9],
  ['The Button Parade', 'Family', '2026-02-28', 20, 0.91, 2.2],
  ['Red Clay', 'Theater', '2026-03-14', 46, 0.83, 1.7],
  ['Hollow Pine', 'Music', '2026-03-28', 42, 0.81, 1.9],
];

/** One row per show per day: the shape a ticketing export would land in. */
export function buildRows() {
  const rand = rng(20261218);
  const asOf = toDay(AS_OF);
  const shows = [];
  const sales = [];
  for (const [season, list] of [['2025-26', LAST_SEASON], ['2026-27', THIS_SEASON]]) {
    list.forEach(([title, genre, date, price, share, late], i) => {
      const id = `${season === '2026-27' ? 'B' : 'A'}${String(i + 1).padStart(2, '0')}`;
      const showDay = toDay(date);
      shows.push({ id, season, title, genre, date, price, seats: SEATS });
      const target = Math.round(SEATS * share);
      const weights = [];
      for (let d = WINDOW; d >= 0; d--) {
        const t = (WINDOW - d + 1) / (WINDOW + 1);
        const weekday = new Date((showDay - d) * DAY).getUTCDay();
        const launch = d > WINDOW - 4 ? 3.2 : 1;
        weights.push(launch * Math.pow(t, late) * (weekday === 5 ? 1.35 : weekday === 0 ? 0.7 : 1) * (0.55 + rand() * 0.9) + 0.05);
      }
      const total = weights.reduce((a, b) => a + b, 0);
      let run = 0;
      let sold = 0;
      weights.forEach((w, k) => {
        run += w;
        const upTo = Math.round((run / total) * target);
        const tickets = upTo - sold;
        sold = upTo;
        const day = showDay - WINDOW + k;
        if (tickets > 0 && day <= asOf) sales.push({ show: id, day, tickets, revenue: tickets * price });
      });
    });
  }
  return { shows, sales };
}

/** Same day of the season, one year earlier (364 days keeps the weekday). */
export const YEAR = 364;
const sum = (rows, k) => rows.reduce((a, r) => a + r[k], 0);

/** Everything the dashboard shows, from the raw rows and a genre filter. */
export function summarize({ shows, sales }, genre = 'All') {
  const asOf = toDay(AS_OF);
  const picked = shows.filter((s) => genre === 'All' || s.genre === genre);
  const bySeason = (season) => {
    const ids = new Set(picked.filter((s) => s.season === season).map((s) => s.id));
    return sales.filter((r) => ids.has(r.show));
  };
  const now = bySeason('2026-27');
  const before = bySeason('2025-26');
  const beforeSame = before.filter((r) => r.day <= asOf - YEAR);

  const start = toDay('2026-05-22');
  const end = toDay('2027-03-27');
  const line = (rows, shift, stop) => {
    const daily = new Map();
    rows.forEach((r) => {
      const at = daily.get(r.day + shift) || [0, 0];
      daily.set(r.day + shift, [at[0] + r.revenue, at[1] + r.tickets]);
    });
    const out = [];
    let total = 0;
    let tickets = 0;
    for (let d = start; d <= stop; d++) {
      total += daily.get(d)?.[0] || 0;
      tickets += daily.get(d)?.[1] || 0;
      if ((d - start) % 7 === 0 || d === stop) out.push({ day: d, value: total, tickets });
    }
    return out;
  };

  const perShow = picked
    .filter((s) => s.season === '2026-27')
    .map((s) => {
      const rows = now.filter((r) => r.show === s.id);
      const daysOut = toDay(s.date) - asOf;
      const sold = sum(rows, 'tickets');
      // What last season's shows in the same genre had sold this many days out.
      const peers = shows.filter((p) => p.season === '2025-26' && p.genre === s.genre);
      const typical = daysOut > 0
        ? Math.round(peers.reduce((a, p) => a + sum(sales.filter((r) => r.show === p.id && r.day <= toDay(p.date) - daysOut), 'tickets'), 0) / peers.length)
        : null;
      return { ...s, daysOut, sold, revenue: sum(rows, 'revenue'), typical };
    });

  return {
    tickets: sum(now, 'tickets'),
    revenue: sum(now, 'revenue'),
    ticketsBefore: sum(beforeSame, 'tickets'),
    revenueBefore: sum(beforeSame, 'revenue'),
    line: line(now, 0, asOf),
    lineBefore: line(before, YEAR, end),
    start,
    end,
    asOf,
    shows: perShow,
  };
}

/**
 * The checks. Three work revenue out a second way and compare. The rest look
 * at the rows. They run in the visitor's browser and in `npm test`.
 */
export function runChecks(data) {
  const { shows, sales } = data;
  const asOf = toDay(AS_OF);
  const byId = new Map(shows.map((s) => [s.id, s]));
  const s = summarize(data);
  const keys = new Set(sales.map((r) => `${r.show}|${r.day}`));
  const soldBy = new Map();
  sales.forEach((r) => soldBy.set(r.show, (soldBy.get(r.show) || 0) + r.tickets));
  const genreTotal = GENRES.reduce((a, g) => a + summarize(data, g).revenue, 0);
  const priceTotal = shows.filter((x) => x.season === '2026-27').reduce((a, x) => a + x.price * (soldBy.get(x.id) || 0), 0);
  return [
    { name: 'One row per show per day', ok: keys.size === sales.length, detail: `${sales.length.toLocaleString('en-US')} rows, ${keys.size.toLocaleString('en-US')} unique` },
    { name: 'No show has sold more seats than the hall has', ok: [...soldBy].every(([id, n]) => !byId.has(id) || n <= byId.get(id).seats), detail: `Most sold: ${Math.max(...soldBy.values())} of ${SEATS}` },
    { name: 'This season’s revenue equals tickets times price', ok: priceTotal === s.revenue, detail: `$${priceTotal.toLocaleString('en-US')} against $${s.revenue.toLocaleString('en-US')}` },
    { name: 'Genres add up to the total', ok: genreTotal === s.revenue, detail: `$${genreTotal.toLocaleString('en-US')} against $${s.revenue.toLocaleString('en-US')}` },
    { name: 'The chart ends on the headline number', ok: s.line.at(-1).value === s.revenue, detail: `$${s.line.at(-1).value.toLocaleString('en-US')} against $${s.revenue.toLocaleString('en-US')}` },
    { name: 'Every sale belongs to a known show, on or before the data date', ok: sales.every((r) => byId.has(r.show) && r.day <= asOf), detail: `Data through ${AS_OF}` },
    { name: 'Yesterday’s sales arrived', ok: sales.some((r) => r.day === asOf), detail: `${sales.filter((r) => r.day === asOf).length} shows sold tickets on the last day` },
  ];
}

/** The faults a visitor can cause, each one a kind of bad load that really happens. */
export const FAULTS = {
  duplicate: {
    label: 'Load a Day Twice',
    apply: ({ shows, sales }) => {
      const day = toDay('2026-12-11');
      return { shows, sales: [...sales, ...sales.filter((r) => r.day === day)] };
    },
  },
  missing: {
    label: 'Lose Last Night’s Load',
    apply: ({ shows, sales }) => ({ shows, sales: sales.filter((r) => r.day !== toDay(AS_OF)) }),
  },
  price: {
    label: 'Garble a Price',
    apply: ({ shows, sales }) => ({ shows, sales: sales.map((r) => (r.show === 'B08' && r.day === toDay('2026-12-10') ? { ...r, revenue: r.revenue * 10 } : r)) }),
  },
  genre: {
    label: 'Misspell a Genre',
    apply: ({ shows, sales }) => ({ shows: shows.map((s) => (s.id === 'B01' ? { ...s, genre: 'Musci' } : s)), sales }),
  },
  future: {
    label: 'Date a Sale Tomorrow',
    apply: ({ shows, sales }) => ({ shows, sales: [...sales, { show: 'B08', day: toDay(AS_OF) + 1, tickets: 1, revenue: shows.find((s) => s.id === 'B08').price }] }),
  },
};

/** The hall: curved rows, front to back. Returns seats in the order they sell. */
export function buildHall() {
  const rows = [22, 26, 30, 34, 38, 42, 44, 48, 50, 52, 54, 56, 60, 62];
  const seats = [];
  const rand = rng(77);
  rows.forEach((n, r) => {
    const radius = 210 + r * 27 + (r > 8 ? 24 : 0);
    const spread = 0.98 + r * 0.006;
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
      const aisle = Math.abs(u) > 0.36 ? Math.sign(u) * 0.05 : 0;
      const a = u * spread * 0.93 + aisle;
      seats.push({
        x: +(500 + Math.sin(a) * radius).toFixed(1),
        y: +(Math.cos(a) * radius - 90).toFixed(1),
        // Good seats go first, with enough noise that it looks like people chose them.
        order: Math.abs(u) * 0.9 + Math.abs(r - 4) * 0.07 + rand() * 0.75,
      });
    }
  });
  return seats.sort((a, b) => a.order - b.order).map(({ x, y }) => ({ x, y }));
}
