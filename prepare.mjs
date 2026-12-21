// Both HTML pages are ready to serve. Run this file after editing docs/index.html.
// Optionally pass the final deployment URL to set an absolute social preview image.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const docs = fileURLToPath(new URL('./docs/', import.meta.url));
const groomPath = join(docs, 'index.html');
const brideDir = join(docs, 'bride');
const source = readFileSync(groomPath, 'utf8');
let groom = source;
const base = process.argv[2];
if (base) {
  const url = new URL(base);
  assert(url.protocol === 'https:' && !url.username && !url.password &&
    !url.search && !url.hash && !url.pathname.endsWith('.html'),
    'Pass an HTTPS site directory, e.g. https://username.github.io/akash-priya-wedding/');
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  const image = new URL('assets/couple.webp', url).href.replaceAll('&', '&amp;');
  const tag = /<meta property="og:image" content="[^"]+">/;
  assert(tag.test(groom), 'Missing og:image tag');
  groom = groom.replace(tag, () => '<meta property="og:image" content="' + image + '">');
}

// Priya's invitation has its own title, name order and URL for sharing.
const bride = groom
  .replace('<html lang="en"', '<html data-side="bride" lang="en"')
  .replaceAll('Akash &amp; Priya', 'Priya &amp; Akash')
  .replaceAll('Lakhmara and Rohilla', 'Rohilla and Lakhmara')
  .replaceAll('Lakhmara &amp; Rohilla', 'Rohilla &amp; Lakhmara')
  .replaceAll('class="first">Akash', 'class="first">Priya')
  .replaceAll('class="second">Priya', 'class="second">Akash')
  .replace('href="bride/"', 'href="../"')
  .replace('Bride’s invitation', 'Groom’s invitation')
  .replace(/(href|srcset|src|content)="(assets\/|fonts\/|style\.css|invite\.js)/g, '$1="../$2');

// Check both pages before writing. Pages can be hosted below a repository path.
function checkLink(folder, path) {
  if (/^https:/.test(path)) return;
  assert(!path.startsWith('/'), 'Use a path relative to the page for ' + path);
  const filename = join(folder, path.split('?')[0]);
  if (path.endsWith('/')) {
    if (filename === join(brideDir, '/')) return; // Written below.
    assert(existsSync(join(filename, 'index.html')), path);
  } else {
    assert(existsSync(filename), path);
  }
}
for (const [markup, folder] of [[groom, docs], [bride, brideDir]]) {
  const ids = Array.from(markup.matchAll(/\sid="([^"]+)"/g), m => m[1]);
  assert.equal(ids.length, new Set(ids).size, 'Duplicate id');
  for (const [, path] of markup.matchAll(/(?:src|srcset|href)="(.+?)"/g)) {
    if (path.startsWith('#')) assert(ids.includes(path.slice(1)), path);
    else checkLink(folder, path);
  }
  for (const [, id] of markup.matchAll(/(?:for|aria-labelledby|aria-controls)="(.+?)"/g)) {
    assert(ids.includes(id), id);
  }
  const preview = markup.match(/<meta property="og:image" content="([^"]+)"/);
  assert(preview, 'Missing social preview');
  checkLink(folder, preview[1]);
  assert(markup.includes('2027-01-18') && markup.includes('7:15 PM') && markup.includes('8:15 PM'));
}
assert(bride.includes('Priya &amp; Akash · Wedding Invitation'));
assert(bride.includes('data-side="bride"') && bride.includes('id="switchSide" href="../"'));
assert.equal(new Date('2027-01-18T00:00:00Z').getUTCDay(), 1);
const css = readFileSync(join(docs, 'style.css'), 'utf8');
for (const [, url] of css.matchAll(/url\(([^)]+)\)/g)) {
  checkLink(docs, url.replace(/^['"]|['"]$/g, ''));
}

mkdirSync(brideDir, { recursive: true });
if (source !== groom) writeFileSync(groomPath, groom);
writeFileSync(join(brideDir, 'index.html'), bride);
console.log('Prepared both invitations and checked dates, links, labels and assets.');
