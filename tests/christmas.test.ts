// The Christmas decorations (google-workspace/site/christmas.js): when they go up and come down, which
// pages stay plain, and the Advent calendar. The rest of the year the site must be exactly its usual self.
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

test('in season: masthead, lights, calendar and trees; a reader can take them all down', { skip }, () => {
  const app = on('2026-12-14'), home = app.render('/', {});
  assert.ok(home.festive);
  for (const part of ['class="xm-lights"', 'class="xm-calendar"', 'class="xm-trees"', 'class="xm-icon"', '11 days to Christmas', 'width="2480" height="280"']) assert.ok(home.html.includes(part), part);
  const off = app.render('/', { decorations: false });
  assert.equal(off.festive, false);
  assert.ok(!/xm-(lights|calendar|trees|icon|cap)/.test(off.html) && off.html.includes('Put up the Christmas decorations') && off.html.includes('/d/usual='));
});

test('a story about a loss is never decorated', { skip }, () => {
  const page = on('2026-12-14').render(loss.path, {});
  assert.equal(page.festive, false);
  assert.ok(!/xm-|data-decorations/.test(page.html));
  for (const title of ['Remembering Fafa', 'A Funeral', 'In Memory of a Friend', 'A Candlelight Vigil on the Quad']) assert.ok(X.quiet({ id: 'x', title }), title);
  for (const title of ['The Winter Concert', 'Girls and Boys Hockey Preview', 'Remember the Titans Night']) assert.ok(!X.quiet({ id: 'x', title }), title);
});

test('the calendar: one window a day, each a real story; later ones stay dark and keep their secret', { skip }, () => {
  assert.equal(X.CALENDAR.length, 25);
  assert.equal(new Set(X.CALENDAR).size, 25, 'no story twice');
  assert.ok(!X.CALENDAR.some((id: string) => X.quiet({ id, title: id.slice(11).replace(/-/g, ' ') })), 'none about a loss');
  const html = on('2026-12-14').render('/', {}).html;
  assert.equal(count(html, /class="xm-window[ "]/g), 24);
  assert.equal(count(html, /class="xm-window lit/g), 14);
  assert.match(html, /aria-disabled="true" aria-label="December 15, not lit yet"/);
  assert.match(html, /aria-label="December 14: The True Crime Elective"/);
  assert.match(html, /aria-label="The front door, opens December 25"/);
  const christmas = on('2026-12-25').render('/', {}).html;
  assert.equal(count(christmas, /class="xm-window lit/g), 24);
  assert.match(christmas, /class="xm-door lit"/);
  assert.match(christmas, /<p class="xm-date">Christmas Day<\/p>/);
});
