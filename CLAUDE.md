# devontroedel.com

Devon's professional site. **This repo is public**, so nothing private goes in files, commits, or pull requests. Read `README.md` for the layout.

## Gotchas

- 2026-12-21: every job fact lives in `src/data/career.ts`. Don't add one that Devon hasn't confirmed.
- 2026-12-21: the resume PDF and share image are committed files made by `npm run assets`. They go stale if `career.ts` changes and nobody reruns it.
- 2026-12-21: the demo is dated through December 18, 2026 on purpose (`AS_OF` in `venue.mjs`). Moving the date changes every number, so rerun the tests.
- 2026-12-21: demo rows must stay invented. Never paste or reshape real data into them.
- 2026-12-21: `dist-hub/` and `dist-playfinder/` are ignored leftovers from retired builds. `tsconfig.json` excludes them because they slow the type check.
- 2026-12-21: analytics is Cloudflare Web Analytics, turned on in the Cloudflare dashboard (automatic setup), so there is no script in the repo. A Content-Security-Policy added later must allow static.cloudflareinsights.com and cloudflareinsights.com.
