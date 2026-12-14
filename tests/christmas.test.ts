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
  assert.ok(home.html.indexOf('xm-calendar') > home.html.indexOf('id="band-school-culture"') && home.html.indexOf('xm-calendar') < home.html.indexOf('class="join"'), 'the calendar is at the bottom of the front page');
  for (const part of ['class="xm-lights"', 'class="wrap band xm-calendar"', 'class="xm-trees"', '11 days to Christmas', 'width="2480" height="280"']) assert.ok(home.html.includes(part), part);
  const off = app.render('/', { decorations: false });
  assert.equal(off.festive, false);
  assert.ok(!/xm-(lights|calendar|trees|cap)/.test(off.html) && off.html.includes('Put up the Christmas decorations') && off.html.includes('/d/usual='));
});

test('no drawing is cut off on a wide screen', () => {
  // The string of lights was: it stretched with the window while its strip stayed 46 pixels tall.
  const now = new Date('2026-12-14T09:00:00'), season = X.create({ articles: [], byId: new Map(), esc: String, url: String, link: String }, now);
  const svg = /<svg width="(\d+)" height="(\d+)" viewBox="0 0 (\d+) (\d+)"/.exec(season.lights())!.slice(1).map(Number);
  assert.deepEqual(svg.slice(0, 2), svg.slice(2), 'drawn at its own size, never stretched');
  assert.ok(svg[0] >= 5120, 'long enough for the widest screens');
  const css = readFileSync(p('src/styles/christmas.css'), 'utf8');
  for (const [name, w, h] of [['xm-trees', 1600, 120]] as const) {
    const vw = Number(new RegExp('\\.' + name + ' \\{[^}]*height: max\\(\\d+px, ([\\d.]+)vw\\)').exec(css)![1]);
    assert.ok(vw >= h / w * 100 - 1e-9, name + ' grows as fast as the window');
  }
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
  assert.equal(count(html, /class="xm-day/g), 25);
  assert.equal(count(html, /class="xm-day open"/g), 14);
  assert.match(html, /aria-disabled="true" aria-label="December 15, not open yet"/);
  assert.match(html, /aria-label="December 14: The True Crime Elective"/);
  assert.match(html, /class="xm-day xm-door" data-day="25" aria-disabled="true" aria-label="Christmas Day, not open yet"/);
  assert.match(html, /<p class="kicker">December 14<\/p><article class="story size-large/, 'the same story card as the sections');
  const christmas = on('2026-12-25').render('/', {}).html;
  assert.equal(count(christmas, /class="xm-day( xm-door)? open"/g), 25);
  assert.match(christmas, /<p class="kicker">Christmas Day<\/p>/);
});
