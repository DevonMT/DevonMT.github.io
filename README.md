# devontroedel.com

Devon Troedel's professional site: case studies, a working demo dashboard, and a resume. Built with [Astro](https://astro.build) and deployed to GitHub Pages on every push to `main`.

## Commands

```bash
npm ci
npm run dev      # http://localhost:4321
npm run build    # tests, type check, build, then a check that every internal link works
npm run assets   # remakes the resume PDF and share image from the built site (needs Chrome)
```

## Where things are

| Path | What it is |
|---|---|
| `src/data/career.ts` | Every job fact. The home page and the resume both read it. |
| `src/data/projects.ts` | The project cards on the home page |
| `src/lib/venue.mjs` | The demo's made-up data, its checks, and the faults a visitor can cause |
| `src/lib/report.mjs` | A report as a list of blocks: checks it, draws it, and holds the sample views and requests |
| `src/lib/view.mjs` | Draws the chart, tables, and checks, at build time and again in the browser |
| `src/pages/demo.astro` | The demo: a report people can rearrange, save, and add notes to |
| `src/pages/work/` | Case studies |
| `src/content/blog/` | Posts |

After editing `career.ts` or the resume page, run `npm run build`, `npm run assets`, and commit the new PDF.

The demo's venue, shows, and numbers are generated from a fixed seed. None of it comes from an employer.
