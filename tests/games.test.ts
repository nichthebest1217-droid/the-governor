// The mini games (google-workspace/site/games.js): every rink and every flight can be won, the history has a
// source, and the headlines put back together are the paper's own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { p, exists } from '../scripts/lib/util.ts';

for (const file of ['games.js', 'app.js']) new Function(readFileSync(p('google-workspace/site/' + file), 'utf8'))();
const G = (globalThis as any).GovernorGames, A = (globalThis as any).GovernorApp;
const skip = !exists(p('google-workspace/import/archive.json')) && 'run node scripts/build-archive.ts first';
const bundle = skip ? { articles: [], authors: {}, issues: [] } : JSON.parse(readFileSync(p('google-workspace/import/archive.json'), 'utf8'));
const loss = { id: 'loss', path: '/2026/11/17/youth-loss-and-our-connections/', title: 'Youth, Loss, and Our Connections', section: 'sports', authors: [], publishedAt: '2026-11-17' };
const articles = [loss, ...bundle.articles];
const site = (games: unknown) => A.createApp({ articles, authors: bundle.authors, issues: [], settings: {} }, { appUrl: 'https://x/exec', games });
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i * 7919 + 1);

test('In Order: every moment has a source in the archives and does not give its year away', () => {
  assert.equal(new Set(G.HISTORY.map((h: any) => h[0])).size, G.HISTORY.length, 'no two in the same year');
  for (const [year, moment, note, path] of G.HISTORY) {
    assert.ok(year >= 1763 && year <= 2026 && note, moment);
    assert.match(path, /^\/20\d\d\/\d\d\/[a-z0-9-]+\.html$/, moment);
    assert.ok(!/\b1[789]\d\d\b|\b20\d\d\b/.test(moment), moment);
  }
});

test('In Order: five moments, far enough apart to place, never dealt already in order', () => {
  for (const seed of seeds(400)) {
    const { right, dealt } = G.dealHistory(seed), years = right.map((h: any) => h[0]);
    assert.equal(years.length, 5);
    for (let i = 1; i < 5; i++) assert.ok(years[i] - years[i - 1] >= 8, years.join());
    assert.deepEqual(new Set(dealt), new Set(right));
    assert.ok(dealt.filter((h: any, i: number) => h === right[i]).length <= 1);
  }
  assert.deepEqual(G.dealHistory(42), G.dealHistory(42), 'everyone gets the same five on the same day');
});

test('Fresh Ice: every rink can be finished', () => {
  G.RINKS.forEach(([w, h, banks]: number[], level: number) => {
    for (const seed of seeds(150)) {
      const rink = G.makeRink(level, seed), path = rink.solution;
      assert.equal(path[0], rink.start);
      assert.equal(new Set([...path, ...rink.banks]).size, w * h, 'every square is ice or a snowbank, once');
      assert.equal(rink.banks.length, banks);
      for (let i = 1; i < path.length; i++) assert.ok(rink.around(path[i - 1]).includes(path[i]), 'one square at a time');
    }
  });
});

test('Suzie: every flight can bring home all nine innings without a bump', () => {
  for (const seed of seeds(20)) {
    // Tries holding and letting go every tenth of a second, and keeps the flights that are still perfect.
    let flights = new Map<string, any>([['', G.dealFlight(seed)]]), home = false;
    while (flights.size && !home) {
      const next = new Map<string, any>();
      for (const s of flights.values()) for (const held of [true, false]) {
        const t = { ...s, got: s.got.slice(), seen: s.seen.slice() };
        let bump = false;
        for (let i = 0; i < 6 && !bump; i++) bump = !!G.fly(t, held, 1 / 60).bump;
        if (bump || t.innings.some((n: any) => n.x + 30 < t.x && !t.seen.includes(n.n))) continue;
        if (t.x >= G.FLIGHT.far) home = t.got.length === 9;
        next.set(Math.round(t.y / 8) + '/' + Math.round(t.v / 60), t);
      }
      flights = next;
    }
    assert.ok(home, 'flight ' + seed);
  }
});

test('Suzie: a bump costs an inning, and she has to be flown', () => {
  const asleep = G.dealFlight(3);
  while (asleep.x < G.FLIGHT.far) G.fly(asleep, false, 1 / 60);
  assert.ok(asleep.got.length < 5);
  const s = { ...G.dealFlight(3), x: 400, y: 100, got: [0, 1], seen: [0, 1], innings: [], things: [{ kind: 'hawk', x: 402, y: 100, size: 1, p: -402 / 60 }] };
  assert.deepEqual(G.fly(s, false, 1 / 60), { bump: true, lost: 1 });
  assert.deepEqual(G.fly(s, false, 1 / 60), {}, 'then she has a moment to recover');
  assert.deepEqual(s.got, [0]);
});

test('Missing Word: real headlines, one word short, and never a story about a loss', { skip }, () => {
  for (const seed of seeds(300)) {
    const rounds = G.dealHeadlines(articles, seed);
    assert.equal(rounds.length, 5);
    for (const r of rounds) {
      assert.equal(r.before + r.word + r.after, r.article.title);
      assert.equal(new Set(r.options).size, 4);
      assert.ok(r.options.includes(r.word));
      assert.notEqual(r.article.id, 'loss');
      assert.ok(!/(Mr|Ms|Mrs|Dr)\. $/.test(r.before), 'nobody’s name is the question');
    }
  }
  assert.deepEqual(G.dealHeadlines([loss], 1), []);
});

test('the pages: a section in the menu, on the front page, and one page for each game', { skip }, () => {
  const app = site(G), home = app.render('/', {}).html, all = app.render('/games/', {});
  assert.ok(home.includes('data-route="/games/"') && home.includes('id="games-head"'));
  assert.equal(all.title, 'Mini Games | The Governor');
  for (const g of G.GAMES) {
    const page = app.render('/games/' + g.slug + '/', {});
    assert.equal(page.title, g.title + ' | The Governor');
    assert.ok(page.html.includes('gm-head') && !all.html.includes('gm-head'), 'the short heading is for the boards');
    assert.ok(page.html.includes('data-game="' + g.slug + '"') && all.html.includes('data-route="/games/' + g.slug + '/"') && home.includes('data-route="/games/' + g.slug + '/"'), g.slug);
  }
  assert.equal(app.render('/games/nothing-here/', {}).kind, 'not-found');
  assert.ok(!/\/games\//.test(site(null).render('/', {}).html), 'without the file the site is as it was');
});
