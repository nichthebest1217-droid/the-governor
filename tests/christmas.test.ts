// The Christmas decorations (google-workspace/site/christmas.js): when they go up and come down, and which
// pages stay plain. The rest of the year the site must be exactly its usual self.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { p, exists } from '../scripts/lib/util.ts';

for (const file of ['christmas.js', 'app.js']) new Function(readFileSync(p('google-workspace/site/' + file), 'utf8'))();
const X = (globalThis as any).GovernorChristmas, A = (globalThis as any).GovernorApp;
const skip = !exists(p('google-workspace/import/archive.json')) && 'run node scripts/build-archive.ts first';
const bundle = skip ? { articles: [], authors: {}, issues: [] } : JSON.parse(readFileSync(p('google-workspace/import/archive.json'), 'utf8'));
const loss = { ...(bundle.articles[0] ?? {}), id: '2026-11-17-youth-loss-and-our-connections', path: '/2026/11/17/youth-loss-and-our-connections/', title: 'Youth, Loss, and Our Connections', publishedAt: '2026-11-17', cover: null };
const data = { articles: [loss, ...bundle.articles.map((a: any) => ({ ...a, cover: a.cover ? { id: 'c' + a.id, w: 1200, h: 800 } : null }))], authors: bundle.authors, issues: [], brand: { nameplate: { id: 'usual', w: 3794, h: 357 }, wordmark: { id: 'word', w: 2539, h: 322 } }, settings: {} };
const on = (day: string) => { const now = new Date(day + 'T09:00:00'); return A.createApp(data, { appUrl: 'https://x/exec', season: X.active(now) ? (h: unknown) => X.create(h, now) : null }); };
const count = (html: string, what: RegExp) => (html.match(what) ?? []).length;

test('the decorations go up in December and come down by themselves after New Year’s Day', () => {
  assert.deepEqual(['2026-11-30', '2026-12-01', '2026-12-25', '2027-01-01', '2027-01-02', '2027-12-10'].map((d) => X.active(new Date(d + 'T12:00:00'))), [false, true, true, true, false, false]);
  assert.deepEqual(['2026-12-14', '2026-12-24', '2026-12-25', '2026-12-28', '2027-01-01'].map((d) => X.countdown(new Date(d + 'T12:00:00'))), ['11 days to Christmas', 'Christmas is tomorrow', 'Merry Christmas', 'Happy holidays', 'Happy New Year']);
});

test('outside the season every page is exactly what it was without this file', { skip }, () => {
  const plain = A.createApp(data, { appUrl: 'https://x/exec' }), after = on('2027-01-02');
  for (const path of ['/', '/arts/', loss.path, '/issues/', '/about/']) assert.equal(after.render(path, {}).html, plain.render(path, {}).html, path);
  assert.ok(!/xm-|data-decorations/.test(after.render('/', {}).html));
});

test('in season: masthead, lights and the scene on the footer; a reader can take them all down', { skip }, () => {
  const app = on('2026-12-14'), home = app.render('/', {});
  assert.ok(home.festive);
  for (const part of ['class="xm-lights"', 'class="xm-scene"', '11 days to Christmas', 'width="2480" height="280"']) assert.ok(home.html.includes(part), part);
  const off = app.render('/', { decorations: false });
  assert.equal(off.festive, false);
  assert.ok(!/xm-(lights|scene|cap)/.test(off.html) && off.html.includes('Put up the Christmas decorations') && off.html.includes('/d/usual='));
});

test('no drawing is cut off on a wide screen', () => {
  // The string of lights was: it stretched with the window while its strip stayed 46 pixels tall.
  const now = new Date('2026-12-14T09:00:00'), season = X.create({ articles: [], byId: new Map(), esc: String, url: String, link: String }, now);
  const svg = /<svg width="(\d+)" height="(\d+)" viewBox="0 0 (\d+) (\d+)"/.exec(season.lights())!.slice(1).map(Number);
  assert.deepEqual(svg.slice(0, 2), svg.slice(2), 'drawn at its own size, never stretched');
  assert.ok(svg[0] >= 5120, 'long enough for the widest screens');
  const footer = /<svg width="(\d+)" height="(\d+)" viewBox="0 0 (\d+) (\d+)"/.exec(season.scene())!.slice(1).map(Number);
  assert.deepEqual(footer.slice(0, 2), footer.slice(2));
  assert.ok(footer[0] >= 5120);
});

test('the whole scene fits on a phone', () => {
  // It was cropped: a fixed height kept the schoolhouse and the chapel off the sides of a narrow screen.
  const css = readFileSync(p('src/styles/christmas.css'), 'utf8');
  const vw = Number(/--scene: min\(236px, ([\d.]+)vw\);/.exec(css)![1]);
  assert.equal(css.match(/--scene:/g)!.length, 1, 'one size rule for every screen');
  assert.ok(236 / (vw / 100) >= 2 * 353, 'from the middle to the end of the chapel is 353 of its 5200 units');
});

test('a story about a loss is never decorated', { skip }, () => {
  const page = on('2026-12-14').render(loss.path, {});
  assert.equal(page.festive, false);
  assert.ok(!/xm-|data-decorations/.test(page.html));
  for (const title of ['Remembering Fafa', 'A Funeral', 'In Memory of a Friend', 'A Candlelight Vigil on the Quad']) assert.ok(X.quiet({ id: 'x', title }), title);
  for (const title of ['The Winter Concert', 'Girls and Boys Hockey Preview', 'Remember the Titans Night']) assert.ok(!X.quiet({ id: 'x', title }), title);
});

