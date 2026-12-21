// Every internal link, asset, and #anchor in the built site has to exist.
// Reads dist/, so build first: npm run test:links
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const pages = fs.readdirSync('dist', { recursive: true }).map(String).filter((f) => f.endsWith('.html'));

test('internal links resolve', { skip: pages.length === 0 }, () => {
  const broken = [];
  for (const page of pages) {
    const html = fs.readFileSync(path.join('dist', page), 'utf8');
    for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const [where, anchor] = url.split('#');
      const file = [path.join('dist', where), path.join('dist', where, 'index.html')].find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
      if (!file) broken.push(`${page}: ${url}`);
      else if (anchor && !fs.readFileSync(file, 'utf8').includes(`id="${anchor}"`)) broken.push(`${page}: ${url}`);
    }
  }
  assert.deepEqual(broken, []);
});
