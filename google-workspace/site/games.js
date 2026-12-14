/*
 * The Governor's mini games: the Games section of the website, /games/ and one page each.
 *
 * All of them are about the Academy. The history comes from The Governor's Academy Archives
 * (governorsacademyarchives.blogspot.com, the Pescosolido Library), told here in our own words with a
 * link to the post behind every fact; the headlines are the paper's own. app.js draws the pages
 * (list, card, page) and calls wake() when a game is on the screen. Styles: src/styles/games.css.
 */
(function (global) {
  'use strict';

  const ARCHIVES = 'https://governorsacademyarchives.blogspot.com';
  const GAMES = [
    { slug: 'in-order', title: 'In Order', line: 'Five moments from the Academy’s history. Put the oldest first.', how: 'Drag the moments, or use the arrows, until the oldest is on top. Then check the order.' },
    { slug: 'fresh-ice', title: 'Fresh Ice', line: 'Resurface the whole rink without crossing your own track.', how: 'Move with the arrow keys, a swipe, or a tap on the next square. Cover every square once. The snowbanks are in the way.' },
    { slug: 'suzie', title: 'Suzie Flies Home', line: 'It is 1959, and a pigeon is bringing back the baseball score.', how: 'Hold the mouse, a finger or the space bar to climb. Let go to glide. Catch all nine innings on the way to campus, and keep clear of everything else: a bump makes Suzie drop one.' },
    { slug: 'missing-word', title: 'Missing Word', line: 'Five headlines from The Governor, each short of one word.', how: 'Choose the word that belongs in the headline.' },
  ];

  /** Moments for In Order: the year, the moment without its year, what to add once it is solved, and the post it comes from. */
  const HISTORY = [
    [1763, 'Master Moody teaches his first class, 28 students, in the Little Red School House', 'It was March 1, 1763. He went on to teach 526 boys.', '/2007/04/headstone-rubbing-of-master-moody.html'],
    [1775, 'Byfield writes down the names of its own company of about eighty soldiers', 'The notebook is dated January 31, almost three months before Lexington and Concord.', '/2013/10/byfield-minutemen.html'],
    [1782, 'The charity school is incorporated and becomes Dummer Academy', 'Until then it was the Dummer Charity School.', '/2007/04/headstone-rubbing-of-master-moody.html'],
    [1800, 'The headmaster buys a house and moves it to campus to live in', 'Isaac Smith’s house burned in 1914. It was rebuilt as Moody House, which was itself moved in 1995.', '/2007/10/name-this-house.html'],
    [1872, 'The first six girls enroll, as day students from the neighborhood', 'One of them, Carrie Knight, graduated in 1876.', '/2007/04/carrie-g-knight-class-of-1876.html'],
    [1887, 'Perkins is built, as the school’s first gymnasium', 'It stood on the other side of the Mansion House. In the 1920s it was moved and became a dormitory.', '/2014/09/perkins-on-move.html'],
    [1895, 'Fire destroys a dormitory that is only ten years old', 'It stood where the Parsons School House is now.', '/2008/03/1885-dormitory-destroyed-by-fire.html'],
    [1897, 'Students bring out the first volume of a newspaper, The Dummer News', 'Local businesses bought advertisements to get it off the ground.', '/2008/10/arrested.html'],
    [1900, 'An electric trolley starts running past campus', 'Cars left every half hour for Ipswich, Georgetown and Newburyport.', '/2009/03/electric-trolleys-of-early-1900s.html'],
    [1907, 'The baseball players raise the money to level their bumpy field', 'A trustee doubled what every player gave.', '/2012/04/baseball-at-academy.html'],
    [1919, 'The “Dummer Movie Palace” is open, and its first film stars Charlie Chaplin', 'The film was “Shoulder Arms”. Lantern slides had come to the school in 1914.', '/2008/11/movies-at-dummer-academy.html'],
    [1932, 'The baseball field is turned around, because drivers on Route 1 keep stopping to watch', 'Foul balls had been rolling across the road, too.', '/2012/04/baseball-at-academy.html'],
    [1937, 'The first lacrosse squad takes the field', 'Its goalie, Putnam Flint ’37, later gave his stick to the archives.', '/2008/02/put-flint-lacrosse-stick-donated-to.html'],
    [1938, 'The Little Red School House is restored for the school’s 175th birthday', 'Glenn Tilley Morse, a trustee, explained his gift in that year’s Milestone.', '/2008/05/1938-little-red-school-house-restored.html'],
    [1940, 'A goat named Pansy is introduced as the school mascot', 'She met the school at a preseason football game that fall.', '/2007/03/pansy-mascot.html'],
    [1956, 'Perkins dormitory is raised up and moved to Middle Road', 'It made room for the Frost Building. The move was filmed, in color.', '/2007/09/new-home-for-perkins.html'],
    [1959, 'A pigeon named Suzie is trained to fly home with the baseball scores', 'You can fly with her in another of these games.', '/2009/04/governor-dummer-academy-homing-pigeons.html'],
    [1960, 'The Frost rink is built, with nearly eleven miles of pipe under the ice', 'It was the first outdoor artificial rink in its hockey league.', '/2008/09/hockey-at-governors-academy.html'],
    [1964, 'Moseley Chapel is dedicated', 'That was in the spring. In the fall a new teacher, Dick Leavitt, arrived. He was still here in 2013.', '/2013/09/a-tribute-to-our-longest-tenured-teacher.html'],
    [1971, 'Girls are admitted again, and this time the school stays coeducational', 'Through the 1960s even the cheerleaders were all boys.', '/2009/05/pep-squads-at-governor-dummer-academy.html'],
    [1977, 'The baseball field is named for Coach Buster Navins', 'He coached at the school for 41 years.', '/2012/04/baseball-at-academy.html'],
    [1983, 'Students play the faculty at basketball, on donkeys', 'It was a fundraiser for the Ski Club, and The Governor covered it.', '/2008/10/donkey-basketball.html'],
    [1985, 'The first girls’ ice hockey team plays', 'The boys had had ice hockey teams since the 1920s.', '/2012/01/history-of-hockey-at-governors-academy.html'],
    [2005, 'The school takes the name The Governor’s Academy', 'It had been Governor Dummer Academy.', '/2009/01/famous-american-mason-and-dummer.html'],
  ];

  const ICE_NOTES = [
    ['Players first skated on ponds. One was near Parsons.', '/2012/01/history-of-hockey-at-governors-academy.html'],
    ['Before ice hockey there was roller polo, played here in 1885.', '/2012/01/history-of-hockey-at-governors-academy.html'],
    ['The Frost rink of 1960 had nearly eleven miles of pipe under the ice.', '/2008/09/hockey-at-governors-academy.html'],
    ['When a warm day melted the pond, the team practiced on dry land.', '/2008/09/hockey-at-governors-academy.html'],
    ['The outdoor rink was enclosed in 1982.', '/2008/09/hockey-at-governors-academy.html'],
    ['The first girls’ ice hockey team played in 1985.', '/2012/01/history-of-hockey-at-governors-academy.html'],
  ];

  // ---- helpers -----------------------------------------------------------------------------
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  /** Repeatable chance from a number: the same seed deals the same game. */
  function dealer(seed) {
    let s = (seed * 2654435761) >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  const shuffle = (list, chance) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(chance() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const source = (path, words) => '<a href="' + esc(ARCHIVES + path) + '" target="_blank" rel="noopener">' + esc(words || 'From the school archives') + '</a>';
  const store = {
    get: (k) => { try { return global.localStorage.getItem('governor-game-' + k); } catch (e) { return null; } },
    set: (k, v) => { try { global.localStorage.setItem('governor-game-' + k, v); } catch (e) { /* kept for this visit only */ } },
  };

  // ---- the rules, apart from the screen (tests/games.test.ts) -------------------------------
  /** Five moments at least eight years apart, in a shuffled order that is not already right. */
  function dealHistory(seed) {
    const chance = dealer(seed);
    const picked = [];
    shuffle(HISTORY, chance).forEach((h) => { if (picked.length < 5 && picked.every((p) => Math.abs(p[0] - h[0]) >= 8)) picked.push(h); });
    const right = picked.slice().sort((a, b) => a[0] - b[0]);
    let dealt = shuffle(picked, chance);
    while (dealt.filter((h, i) => h === right[i]).length > 1 || dealt.every((h, i) => h === right[4 - i])) dealt = shuffle(dealt, chance);
    return { right: right, dealt: dealt };
  }

  const RINKS = [[4, 4, 1], [5, 4, 2], [5, 5, 3], [6, 5, 4], [7, 5, 5], [8, 5, 6]];
  /** A rink that can always be finished: a path over every square is drawn first, and its last few squares become snowbanks. */
  function makeRink(level, seed) {
    const [w, h, banks] = RINKS[Math.min(level, RINKS.length - 1)];
    const chance = dealer(seed);
    let path = [];
    range(h).forEach((y) => range(w).forEach((x) => path.push((y % 2 ? w - 1 - x : x) + y * w)));
    const around = (c) => [c % w > 0 ? c - 1 : -1, c % w < w - 1 ? c + 1 : -1, c - w, c + w].filter((n) => n >= 0 && n < w * h);
    for (let i = 0; i < w * h * 14; i++) {
      if (chance() < 0.5) path.reverse();
      const end = path[path.length - 1], options = around(end).filter((n) => n !== path[path.length - 2]);
      const at = path.indexOf(options[Math.floor(chance() * options.length)]);
      path = path.slice(0, at + 1).concat(path.slice(at + 1).reverse());
    }
    return { w: w, h: h, start: path[0], banks: path.slice(w * h - banks), solution: path.slice(0, w * h - banks), around: around };
  }

  const FLIGHT = { far: 6960, top: 20, ground: 300 };
  /** Suzie's way home: nine innings to catch, evenly spaced, and between them trees, kites and hawks she can always get past. */
  function dealFlight(seed) {
    const chance = dealer(seed), innings = [], things = [];
    range(27).forEach((k) => {
      const x = 400 + k * 232;
      if (k % 3 === 0) { innings.push({ n: k / 3, x: x, y: 66 + chance() * 160, runs: Math.floor(chance() * chance() * 4.4) }); return; }
      const kind = k < 3 ? 'tree' : ['tree', 'kite', 'hawk'][Math.floor(chance() * 3)], size = 62 + chance() * 66, p = chance() * 6;
      things.push({ kind: kind, x: x, y: kind === 'tree' ? FLIGHT.ground : kind === 'kite' ? 48 + chance() * 92 : 80 + chance() * 120, size: size, p: p });
      if (kind === 'tree' && k > 9 && chance() < 0.5) things.push({ kind: 'kite', x: x, y: 44 + chance() * (FLIGHT.ground - size - 44 - 135), size: 1, p: p }); // a gate
    });
    return { x: 0, y: 150, v: 0, safe: 0, got: [], seen: [], innings: innings, things: things };
  }
  /** Where a kite or a hawk is while she is at x. */
  const bob = (t, x) => (t.kind === 'hawk' ? t.y + Math.sin(x / 60 + t.p) * 30 : t.kind === 'kite' ? t.y + Math.sin(x / 90 + t.p) * 8 : t.y);
  const bumps = (t, s) => {
    const dx = Math.abs(t.x - s.x);
    return t.kind === 'tree' ? dx < t.size * 0.2 + 9 && s.y > FLIGHT.ground - t.size + 6 + dx * 1.5 : Math.hypot(dx / 1.25, bob(t, s.x) - s.y) < 22;
  };
  /** One moment of the flight. Says what happened in it: { got } an inning, { bump, lost } a bump and the inning it cost. */
  function fly(s, held, dt) {
    const out = {};
    s.x += (135 + 45 * s.x / FLIGHT.far) * dt;
    s.v += ((held ? -190 : 150) - s.v) * Math.min(1, dt * 3.6);
    s.y += s.v * dt;
    if (s.y < FLIGHT.top) { s.y = FLIGHT.top; s.v = 0; } else if (s.y > FLIGHT.ground - 12) { s.y = FLIGHT.ground - 12; s.v = 0; }
    s.safe = Math.max(0, s.safe - dt);
    s.innings.forEach((i) => { if (s.seen.indexOf(i.n) < 0 && Math.hypot(i.x - s.x, i.y - s.y) < 29) { s.seen.push(i.n); s.got.push(i.n); out.got = i.n; } });
    if (!s.safe && s.things.some((t) => bumps(t, s))) { s.safe = 1.6; s.v = -120; out.bump = true; if (s.got.length) out.lost = s.got.pop(); }
    return out;
  }

  /** Stories about a loss are never made into a game, nor are headlines with nothing to guess. */
  const SOMBRE = /\b(remembering|in memoriam|in memory|obituary|funeral|loss|mourning|grief|tribute|vigil)\b/i;
  const SMALL = /^(about|after|before|behind|being|between|does|from|govs|governor|governors|have|into|just|like|more|over|should|than|that|their|them|there|they|this|through|towards|until|what|when|where|which|with|without|your)$/i;
  const plain = (word) => word.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '');
  /** Five headlines, each with one word taken out and three words from other headlines beside it. */
  function dealHeadlines(articles, seed) {
    const chance = dealer(seed);
    const able = articles.filter((a) => !SOMBRE.test(a.title) && a.title.split(/\s+/).length >= 4).map((a) => {
      const all = a.title.split(/\s+/);
      const good = range(all.length).filter((i) => { const w = plain(all[i]); return w.length >= 4 && /^[A-Z][a-z]+(-[A-Za-z]+)*$/.test(w) && !SMALL.test(w) && !/^(Mr|Ms|Mrs|Dr)\.$/.test(all[i - 1] || '') && all.filter((x) => plain(x).toLowerCase() === w.toLowerCase()).length === 1; });
      return { article: a, all: all, good: good };
    }).filter((x) => x.good.length);
    const pool = Array.from(new Set(able.reduce((list, x) => list.concat(x.good.map((i) => plain(x.all[i]))), [])));
    return shuffle(able, chance).slice(0, 5).map((x) => {
      const at = x.good[Math.floor(chance() * x.good.length)], word = plain(x.all[at]), inside = x.all.map((w) => plain(w).toLowerCase());
      const others = shuffle(pool.filter((w) => inside.indexOf(w.toLowerCase()) < 0), chance).sort((a, b) => Math.abs(a.length - word.length) - Math.abs(b.length - word.length)).slice(0, 9);
      const i = x.all[at].indexOf(word);
      return { article: x.article, word: word, before: x.all.slice(0, at).concat(x.all[at].slice(0, i)).join(' '), after: [x.all[at].slice(i + word.length)].concat(x.all.slice(at + 1)).join(' '), options: shuffle(shuffle(others, chance).slice(0, 3).concat(word), chance) };
    });
  }

  // ---- drawings and pages --------------------------------------------------------------------
  const art = (inner) => '<svg viewBox="0 0 180 120" aria-hidden="true" focusable="false">' + inner + '</svg>';
  const DRAWINGS = {
    'in-order': art('<path d="M52 24h76v20H52zM52 50h76v20H52zM52 76h76v20H52z"/><path d="M62 34h38M62 60h52M62 86h30"/><path class="gm-red" d="M36 30v60M30 82l6 8 6-8"/>'),
    'fresh-ice': art('<rect x="28" y="24" width="124" height="72" rx="20"/><path d="M90 24v72"/><circle cx="90" cy="60" r="11"/><path d="M28 48h9v24h-9M152 48h-9v24h9"/><path class="gm-red" d="M46 40h30M46 40v14h24v14H46v14h30"/>'),
    suzie: art('<g transform="translate(92 58)"><path class="gm-white" d="M-28 2l-30-12 4 12-6 10z"/><ellipse class="gm-white" rx="32" ry="17"/><circle class="gm-white" cx="30" cy="-14" r="12"/><path class="gm-red" d="M42-17l11 5-11 4z"/><circle class="gm-dot" cx="33" cy="-16" r="2"/><path class="gm-white" d="M10-8Q-6-46-38-44-22-4-14 2z"/><path class="gm-red" d="M-6 17H10v9H-6z"/></g><path d="M30 104h120"/>'),
    'missing-word': art('<path d="M54 18h72v84H54z"/><path d="M64 30h52M64 34h52"/><path class="gm-red" d="M64 44h20v12H64z"/><path d="M90 50h26M64 66h22M64 74h22M64 82h22M64 90h22M94 66h22v24H94z"/>'),
  };
  const drawing = (slug) => '<span class="gm-art">' + (DRAWINGS[slug] || '') + '</span>';

  /** One game on the front page and on /games/: the same shape as a story card. */
  const card = (g, link) => '<article class="story size-small gm-card">' + link('/games/' + g.slug + '/', drawing(g.slug), ' class="media" tabindex="-1" aria-hidden="true"')
    + '<div class="story-text"><h3 class="hed">' + link('/games/' + g.slug + '/', esc(g.title)) + '</h3><p class="dek">' + esc(g.line) + '</p></div></article>';
  const cards = (link) => '<div class="row-4 gm-cards">' + GAMES.map((g) => card(g, link)).join('') + '</div>';
  const band = (link) => '<section class="wrap band" aria-labelledby="games-head"><div class="band-head"><h2 id="games-head">' + link('/games/', 'Mini Games') + '</h2>' + link('/games/', 'All games', ' class="more-link"') + '</div>' + cards(link) + '</section>';

  function page(slug, h) {
    const head = (kicker, title, text) => '<header class="page-head' + (slug ? ' gm-head' : '') + '">' + kicker + '<h1>' + esc(title) + '</h1><p>' + esc(text) + '</p></header>';
    if (!slug) {
      return { title: 'Mini Games', main: '<div class="wrap">' + head('<span class="kicker">Play</span>', 'Mini Games', 'Short games about The Governor’s Academy: its history, its rink, its pigeon and its newspaper.') + cards(h.link)
        + '<p class="gm-credit">The history in these games comes from ' + source('/', 'The Governor’s Academy Archives') + ', kept by the Pescosolido Library.</p></div>' };
    }
    const g = GAMES.find((x) => x.slug === slug);
    if (!g) return null;
    return { title: g.title, main: '<div class="wrap">' + head(h.link('/games/', 'Mini Games', ' class="kicker"'), g.title, g.how)
      + '<div class="gm-play" data-game="' + g.slug + '"></div>'
      + '<h2 class="label-head gm-more">More games</h2><div class="row-3 gm-cards">' + GAMES.filter((x) => x !== g).map((x) => card(x, h.link)).join('') + '</div></div>' };
  }

  // ---- In Order ------------------------------------------------------------------------------
  function playInOrder(box) {
    let round = 0, order, right, tries, solved, letGo = null;
    const today = Math.floor((Date.now() - new Date(2026, 0, 1).getTime()) / 864e5); // everyone gets the same five each day
    box.innerHTML = '<p class="gm-end">Oldest</p><ol class="gm-moments"></ol><p class="gm-end">Newest</p><div class="gm-bar"><button type="button" class="button" data-main></button><p class="gm-say" role="status"></p></div>';
    const list = box.querySelector('ol'), main = box.querySelector('[data-main]'), say = box.querySelector('.gm-say');
    function draw(checked) {
      list.className = 'gm-moments' + (solved ? ' solved' : '');
      list.innerHTML = order.map((m, i) => '<li class="gm-moment' + (checked ? (m === right[i] ? ' ok' : ' off') : '') + '" data-i="' + i + '">' + (solved ? '<strong class="gm-year">' + m[0] + '</strong>' : '<span class="gm-grip" aria-hidden="true"></span>')
        + '<div><p>' + esc(m[1]) + '</p>' + (solved ? '<p class="gm-note">' + esc(m[2]) + ' ' + source(m[3], 'From the archives') + '</p>' : '') + '</div>'
        + (solved ? '' : '<span class="gm-arrows"><button type="button" data-up aria-label="Move earlier: ' + esc(m[1]) + '"' + (i ? '' : ' disabled') + '>↑</button><button type="button" data-down aria-label="Move later: ' + esc(m[1]) + '"' + (i < 4 ? '' : ' disabled') + '>↓</button></span>') + '</li>').join('');
      main.textContent = solved ? 'Five more' : 'Check the order';
    }
    const deal = () => { const d = dealHistory(today * 31 + round * 7 + 5); order = d.dealt; right = d.right; tries = 0; solved = false; say.textContent = ''; draw(); };
    const swap = (a, b) => { const t = order[a]; order[a] = order[b]; order[b] = t; };
    list.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const up = b.hasAttribute('data-up'), i = Number(b.closest('li').getAttribute('data-i')), to = i + (up ? -1 : 1);
      swap(i, to); say.textContent = ''; draw();
      const row = list.children[to], same = row.querySelector(up ? '[data-up]' : '[data-down]');
      (same.disabled ? row.querySelector(up ? '[data-down]' : '[data-up]') : same).focus();
    };
    main.onclick = () => {
      if (solved) { round++; deal(); return; }
      tries++;
      const good = order.filter((m, i) => m === right[i]).length;
      solved = good === 5;
      draw(true);
      say.textContent = solved ? (tries === 1 ? 'Right the first time.' : 'Right, in ' + tries + ' tries.') : good === 0 ? 'None are in place yet.' : good + (good === 1 ? ' is' : ' are') + ' in the right place.';
    };
    // Dragging: the moment follows the pointer, and its neighbours step aside. (A finger on the words scrolls the page; on the grip it drags.)
    list.onpointerdown = (e) => {
      const row = e.target.closest('li');
      if (!row || solved || letGo || e.target.closest('button') || (e.pointerType === 'mouse' ? e.button !== 0 : !e.target.closest('.gm-grip'))) return;
      e.preventDefault();
      let at = Number(row.getAttribute('data-i')), shift = 0;
      const grab = e.clientY - row.getBoundingClientRect().top, middle = (el) => { const r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2; };
      Array.from(list.children).forEach((r) => r.classList.remove('ok', 'off'));
      row.classList.add('held');
      const drag = (ev) => {
        while (row.previousElementSibling && ev.clientY < middle(row.previousElementSibling)) { list.insertBefore(row.previousElementSibling, row.nextElementSibling); swap(at, at - 1); at--; }
        while (row.nextElementSibling && ev.clientY > middle(row.nextElementSibling)) { list.insertBefore(row.nextElementSibling, row); swap(at, at + 1); at++; }
        shift = ev.clientY - grab - (row.getBoundingClientRect().top - shift);
        row.style.transform = 'translateY(' + shift.toFixed(1) + 'px)';
      };
      letGo = () => { ['pointermove', 'pointerup', 'pointercancel'].forEach((n) => global.removeEventListener(n, n === 'pointermove' ? drag : letGo)); letGo = null; say.textContent = ''; draw(); };
      global.addEventListener('pointermove', drag); global.addEventListener('pointerup', letGo); global.addEventListener('pointercancel', letGo);
    };
    deal();
    return () => { if (letGo) letGo(); };
  }

  // ---- Fresh Ice -----------------------------------------------------------------------------
  function playFreshIce(box, doc) {
    const U = 40;
    let level = Math.min(RINKS.length - 1, Number(store.get('ice')) || 0), seed = Math.floor(Math.random() * 1e6), rink, track, from = null;
    box.innerHTML = '<div class="gm-rink"></div><div class="gm-bar"><button type="button" class="button" data-next>Next rink</button><button type="button" class="button ghost" data-undo>Undo</button><button type="button" class="button ghost" data-restart>Start over</button><p class="gm-say" role="status"></p></div>';
    const stage = box.querySelector('.gm-rink'), say = box.querySelector('.gm-say'), next = box.querySelector('[data-next]'), undo = box.querySelector('[data-undo]'), restart = box.querySelector('[data-restart]');
    const at = (c) => [(c % rink.w) * U + U / 2, Math.floor(c / rink.w) * U + U / 2];
    const head = () => track[track.length - 1];
    const total = () => rink.w * rink.h - rink.banks.length;
    const free = (c) => rink.around(head()).indexOf(c) >= 0 && rink.banks.indexOf(c) < 0 && track.indexOf(c) < 0;
    function fresh() {
      rink = makeRink(level, seed); track = [rink.start];
      const W = rink.w * U, H = rink.h * U;
      stage.style.cssText = '--w:' + rink.w + ';--h:' + rink.h;
      stage.innerHTML = '<svg viewBox="-3 -3 ' + (W + 6) + ' ' + (H + 6) + '" role="img"><clipPath id="gm-boards"><rect width="' + W + '" height="' + H + '" rx="22"/></clipPath><g clip-path="url(#gm-boards)"><rect class="gm-ice" width="' + W + '" height="' + H + '"/>'
        + range(rink.w * rink.h).map((c) => { const x = (c % rink.w) * U, y = Math.floor(c / rink.w) * U; return rink.banks.indexOf(c) >= 0 ? '<path class="gm-bank" d="M' + (x + 3) + ' ' + (y + 32) + 'c6-13 9-22 17-22s13 10 17 22zm11-7c1-5 3-8 6-9m4 9c0-3 1-4 2-5"/>' : '<g data-c="' + c + '"><rect x="' + x + '" y="' + y + '" width="' + U + '" height="' + U + '"/><path d="M' + (x + 11) + ' ' + (y + 17) + 'l7-5M' + (x + 19) + ' ' + (y + 27) + 'l9-6"/></g>'; }).join('')
        + '<path class="gm-mid" d="M' + W / 2 + ' 0v' + H + '"/><circle class="gm-mid" cx="' + W / 2 + '" cy="' + H / 2 + '" r="' + U * 0.7 + '"/></g><rect class="gm-board" width="' + W + '" height="' + H + '" rx="22"/><polyline class="gm-track"/>'
        + '<g class="gm-machine"><rect x="-13" y="-9" width="26" height="18" rx="3"/><path d="M-5 -9v18M8 -5v10"/></g></svg>';
      show();
    }
    function show() {
      const done = track.length === total(), here = at(head()), last = track.length > 1 ? at(track[track.length - 2]) : [here[0] - 1, here[1]];
      let ways = 0;
      stage.querySelectorAll('[data-c]').forEach((g) => { const c = Number(g.getAttribute('data-c')), way = free(c); if (way) ways++; g.setAttribute('class', track.indexOf(c) >= 0 ? 'done' : way ? 'next' : ''); });
      stage.querySelector('.gm-track').setAttribute('points', track.map((c) => at(c).join(',')).join(' '));
      stage.querySelector('.gm-machine').setAttribute('transform', 'translate(' + here.join(' ') + ') rotate(' + Math.round(Math.atan2(here[1] - last[1], here[0] - last[0]) * 180 / Math.PI) + ')');
      stage.querySelector('svg').setAttribute('aria-label', 'Rink ' + (level + 1) + ': ' + track.length + ' of ' + total() + ' squares resurfaced');
      next.hidden = !done; undo.hidden = restart.hidden = done; undo.disabled = restart.disabled = track.length < 2;
      next.textContent = level < RINKS.length - 1 ? 'Next rink' : 'Another rink';
      if (done) { say.innerHTML = 'A clean sheet. ' + esc(ICE_NOTES[level][0]) + ' ' + source(ICE_NOTES[level][1], 'From the archives'); if (level < RINKS.length - 1) store.set('ice', level + 1); }
      else say.textContent = ways ? 'Rink ' + (level + 1) + ' of ' + RINKS.length + '. ' + (total() - track.length) + ' to go.' : 'Boxed in. Undo, or start over.';
    }
    const back = () => { if (track.length > 1 && track.length < total()) { track.pop(); show(); } };
    const go = (c) => { if (free(c)) { track.push(c); show(); } else if (track.length > 1 && c === track[track.length - 2]) back(); };
    const keys = (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], view = stage.getBoundingClientRect();
      if (e.metaKey || e.ctrlKey || e.altKey || view.bottom < 60 || view.top > global.innerHeight - 60) return; // with the rink out of sight the arrows scroll the page
      if (d) { e.preventDefault(); const x = head() % rink.w + d[0], y = Math.floor(head() / rink.w) + d[1]; if (x >= 0 && x < rink.w && y >= 0 && y < rink.h) go(y * rink.w + x); } else if (e.key === 'Backspace') { e.preventDefault(); back(); }
    };
    undo.onclick = back; restart.onclick = () => { track = [rink.start]; show(); }; next.onclick = () => { if (level < RINKS.length - 1) level++; seed++; fresh(); };
    // A tap on the next square, or a finger drawn across the ice (quick ones are followed square by square).
    const under = (x, y) => { const el = doc.elementFromPoint(x, y), g = el && el.closest && el.closest('[data-c]'); if (g) { const c = Number(g.getAttribute('data-c')); if (c !== head()) go(c); } };
    stage.onpointerdown = (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; from = [e.clientX, e.clientY]; under(from[0], from[1]); };
    const trace = (e) => { if (!from) return; const n = Math.ceil(Math.hypot(e.clientX - from[0], e.clientY - from[1]) / 12); for (let i = 1; i <= n; i++) under(from[0] + (e.clientX - from[0]) * i / n, from[1] + (e.clientY - from[1]) * i / n); from = [e.clientX, e.clientY]; };
    const lift = () => { from = null; };
    doc.addEventListener('keydown', keys); global.addEventListener('pointermove', trace); global.addEventListener('pointerup', lift); global.addEventListener('pointercancel', lift);
    fresh();
    return () => { doc.removeEventListener('keydown', keys); global.removeEventListener('pointermove', trace); global.removeEventListener('pointerup', lift); global.removeEventListener('pointercancel', lift); };
  }

  // ---- Suzie Flies Home ------------------------------------------------------------------------
  function playSuzie(box, doc) {
    const INK = '#141312', RED = '#9b1b30', SOFT = '#b9b4aa', H = 340, GROUND = FLIGHT.ground, LOFT = GROUND - 64;
    box.innerHTML = '<div class="gm-flight"><canvas tabindex="0" role="img" aria-label="Suzie the homing pigeon, flying home to campus over trees, kites and hawks"></canvas><div class="gm-cover"><button type="button" class="button">Let her go</button></div></div>'
      + '<div class="gm-bar"><div class="gm-innings" aria-hidden="true">' + range(9).map((i) => '<span>' + (i + 1) + '</span>').join('') + '</div><p class="gm-say" role="status"></p></div><div data-result></div>';
    const canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d'), cover = box.querySelector('.gm-cover'), say = box.querySelector('.gm-say'), result = box.querySelector('[data-result]'), marks = box.querySelectorAll('.gm-innings span');
    const hills = range(60).map((i) => ({ x: i * 170 + (i * 97) % 90, h: 12 + (i * 53) % 26, w: 110 + (i * 71) % 130 })), pines = range(120).map((i) => ({ x: i * 84 + (i * 37) % 60, h: 12 + (i * 29) % 18 }));
    let W = 0, zoom = 1, held = false, flying = false, landing = 0, frame = 0, last = 0, flap = 0, s = dealFlight(Math.floor(Math.random() * 1e6) + 1);
    const ink = (w, c) => { ctx.lineWidth = w; ctx.strokeStyle = c || INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; };
    const shape = (pts, fill, open) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (!open) ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.stroke(); };
    const disc = (x, y, r, fill) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); };
    function bird(x, y) {
      const wing = Math.sin(flap) * (held || landing ? 15 : 5);
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.max(-0.35, Math.min(0.35, s.v / 420)));
      if (s.safe > 0 && Math.floor(s.safe * 9) % 2) ctx.globalAlpha = 0.35;
      ink(1.6);
      shape([[-14, 1], [-29, -5], [-27, 1], [-30, 6]], '#fff');
      ctx.beginPath(); ctx.ellipse(0, 0, 16, 8.5, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      disc(15, -7, 6, '#fff'); ctx.stroke();
      shape([[20.5, -8], [26, -6], [20.5, -5]], RED);
      disc(16.5, -8, 1.1, INK);
      ctx.beginPath(); ctx.moveTo(5, -4); ctx.quadraticCurveTo(-3, -12 - wing, -19, -9 - wing * 1.3); ctx.quadraticCurveTo(-11, -2, -7, 1); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = RED; ctx.fillRect(-3, 8, 8, 4); // the score, banded to her leg
      ctx.restore();
    }
    function thing(t, x) {
      const y = bob(t, s.x);
      ink(1.6);
      if (t.kind === 'tree') {
        const h = t.size;
        shape([[x - 3, y - h * 0.16], [x - 3, y], [x + 3, y], [x + 3, y - h * 0.16]], '#fff', true);
        range(3).forEach((i) => { const k = 2 - i, top = y - h + k * h * 0.24, w = h * (0.17 + k * 0.07); shape([[x, top], [x + w, top + h * 0.36], [x - w, top + h * 0.36]], '#fff'); });
      } else if (t.kind === 'kite') {
        ink(1, SOFT); ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.quadraticCurveTo(x - 26, y + 110, x - 60, GROUND); ctx.stroke();
        ink(1.6); shape([[x, y - 20], [x + 14, y - 2], [x, y + 20], [x - 14, y - 2]], '#fff'); shape([[x, y - 20], [x, y + 20]], null, true); shape([[x - 14, y - 2], [x + 14, y - 2]], null, true);
      } else {
        const up = Math.sin(s.x / 22 + t.p) * 7;
        shape([[x - 26, y - 8 - up], [x - 12, y - 6], [x, y + 3], [x + 12, y - 6], [x + 26, y - 8 - up], [x + 13, y + 1], [x, y + 9], [x - 13, y + 1]], INK);
      }
    }
    function diamond(x) { // the backstop of the ball field she starts from, and home plate
      if (x < -90) return;
      ink(1, SOFT); range(5).forEach((i) => { shape([[x - 40 + i * 12, GROUND], [x - 40 + i * 12, GROUND - 92]], null, true); shape([[x - 40, GROUND - 14 - i * 17], [x + 8, GROUND - 14 - i * 17]], null, true); });
      ink(1.6); shape([[x - 40, GROUND], [x - 40, GROUND - 92], [x + 8, GROUND - 92], [x + 30, GROUND - 112]], null, true); shape([[x + 8, GROUND], [x + 8, GROUND - 92]], null, true);
      shape([[x + 40, GROUND], [x + 43, GROUND - 4], [x + 57, GROUND - 4], [x + 60, GROUND]], '#fff');
    }
    function campus(x) { // her loft, and the Little Red School House
      ink(1.6);
      shape([[x, GROUND], [x, GROUND - 50]], null, true); shape([[x - 22, GROUND - 46], [x + 22, GROUND - 46], [x + 22, GROUND - 78], [x, GROUND - 95], [x - 22, GROUND - 78]], '#fff'); disc(x, LOFT, 8, INK);
      const l = x + 64;
      shape([[l, GROUND], [l, GROUND - 40], [l + 92, GROUND - 40], [l + 92, GROUND]], RED); shape([[l - 8, GROUND - 40], [l + 10, GROUND - 66], [l + 82, GROUND - 66], [l + 100, GROUND - 40]], '#fff');
      ctx.fillStyle = '#fff'; [9, 26, 56, 73].forEach((dx) => ctx.fillRect(l + dx, GROUND - 30, 11, 14)); ctx.fillRect(l + 41, GROUND - 28, 11, 28);
    }
    function paint() {
      const at = W * 0.22, seen = (x, m) => x > -m && x < W + m;
      ctx.clearRect(0, 0, W, H);
      ink(1, '#dcd8cf'); hills.forEach((h) => { const x = h.x - s.x * 0.35; if (seen(x, 260)) { ctx.beginPath(); ctx.moveTo(x - h.w, GROUND); ctx.quadraticCurveTo(x, GROUND - h.h * 2.6, x + h.w, GROUND); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); } });
      ink(1, SOFT); pines.forEach((p) => { const x = p.x - s.x * 0.65; if (seen(x, 20)) shape([[x, GROUND - p.h], [x + p.h * 0.32, GROUND], [x - p.h * 0.32, GROUND]], '#fff'); });
      diamond(at - s.x - 46);
      campus(FLIGHT.far - s.x + at);
      s.things.forEach((t) => { const x = t.x - s.x + at; if (seen(x, 80)) thing(t, x); });
      s.innings.forEach((i) => { const x = i.x - s.x + at; if (s.seen.indexOf(i.n) >= 0 || !seen(x, 30)) return; ink(1.6, RED); disc(x, i.y, 14, '#fff'); ctx.stroke(); ctx.fillStyle = RED; ctx.font = '600 15px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i.n + 1), x, i.y + 0.5); });
      ink(1.6); shape([[0, GROUND], [W, GROUND]], null, true);
      ctx.fillStyle = '#e3ded4'; ctx.fillRect(0, H - 16, W, 3); ctx.fillStyle = RED; ctx.fillRect(0, H - 16, W * Math.min(1, s.x / FLIGHT.far), 3); // how far she has come
      bird(at, s.y);
    }
    const size = () => { const r = Math.min(2, global.devicePixelRatio || 1); const wide = canvas.clientWidth || 800; zoom = wide >= 640 ? 1.25 : 1; W = wide / zoom; canvas.style.height = H * zoom + 'px'; canvas.width = Math.round(wide * r); canvas.height = Math.round(H * zoom * r); ctx.setTransform(r * zoom, 0, 0, r * zoom, 0, 0); paint(); };
    const mark = () => marks.forEach((m, i) => m.classList.toggle('got', s.got.indexOf(i) >= 0));
    function tick(t) {
      if (!flying) return;
      frame = global.requestAnimationFrame(tick);
      const dt = doc.hidden ? 0 : Math.min(0.04, (t - last) / 1000 || 0); last = t;
      flap += dt * (held || landing ? 22 : 7);
      if (landing) { landing += dt; s.v *= 0.9; s.y += (LOFT - s.y) * Math.min(1, dt * 5); paint(); if (landing > 1.2) home(); return; }
      const was = fly(s, held, dt);
      if (was.got !== undefined) { say.textContent = 'Got inning ' + (was.got + 1) + '.'; mark(); }
      if (was.bump) { say.textContent = was.lost === undefined ? 'Careful!' : 'She dropped inning ' + (was.lost + 1) + '.'; mark(); }
      if (s.x >= FLIGHT.far) { landing = 0.001; s.safe = 0; }
      paint();
    }
    function home() {
      flying = held = false; global.cancelAnimationFrame(frame);
      const n = s.got.length, best = Math.max(n, Number(store.get('suzie')) || 0), runs = s.innings.reduce((sum, i) => sum + (s.got.indexOf(i.n) >= 0 ? i.runs : 0), 0); store.set('suzie', best);
      say.textContent = n === 9 ? 'Home, with all nine innings!' : 'Home, with ' + n + ' of the nine innings.';
      result.innerHTML = '<table class="gm-score"><caption>The score, as Suzie tells it</caption><tr><th scope="row">Inning</th>' + range(9).map((i) => '<th scope="col">' + (i + 1) + '</th>').join('') + '<th scope="col">Runs</th></tr><tr><th scope="row">Governors</th>' + s.innings.map((i) => '<td>' + (s.got.indexOf(i.n) >= 0 ? i.runs : '?') + '</td>').join('') + '<td><strong>' + runs + (n < 9 ? '+' : '') + '</strong></td></tr></table>'
        + '<p class="gm-note">The score is made up, but Suzie was real. In 1959 the school was training her to fly home with the scores of away games, and Mark Johnson ’62 was appointed Keeper of the Bird. ' + source('/2009/04/governor-dummer-academy-homing-pigeons.html', 'See them in the archives') + '. Your best flight: ' + best + ' of 9.</p>';
      cover.querySelector('button').textContent = 'Fly again'; cover.hidden = false;
    }
    let first = true;
    cover.querySelector('button').onclick = () => {
      if (!first) s = dealFlight(Math.floor(Math.random() * 1e6) + 1);
      first = false; landing = 0; held = false; flying = true; last = global.performance.now(); result.innerHTML = ''; cover.hidden = true; mark();
      say.textContent = 'Hold to climb, let go to glide.'; canvas.focus({ preventScroll: true }); frame = global.requestAnimationFrame(tick);
    };
    const down = (e) => { if (flying) { held = true; e.preventDefault(); } }, up = () => { held = false; };
    const key = (e) => { if (flying && (e.key === ' ' || e.key === 'ArrowUp')) { held = e.type === 'keydown'; e.preventDefault(); } };
    const wired = [[canvas, 'pointerdown', down], [canvas, 'contextmenu', (e) => e.preventDefault()], [global, 'pointerup', up], [global, 'pointercancel', up], [global, 'blur', up], [global, 'resize', size], [doc, 'keydown', key], [doc, 'keyup', key]];
    wired.forEach((w) => w[0].addEventListener(w[1], w[2]));
    size();
    return () => { flying = false; global.cancelAnimationFrame(frame); wired.forEach((w) => w[0].removeEventListener(w[1], w[2])); };
  }

  // ---- Missing Word ----------------------------------------------------------------------------
  function playMissingWord(box, doc, h) {
    let rounds, at, good, answer;
    box.innerHTML = '<div data-body></div><div class="gm-bar"><button type="button" class="button" data-main></button><p class="gm-say" role="status"></p></div>';
    const body = box.querySelector('[data-body]'), main = box.querySelector('[data-main]'), say = box.querySelector('.gm-say');
    function draw() {
      const r = rounds[at];
      main.hidden = !answer;
      if (!r) {
        body.innerHTML = rounds.length ? '<p class="gm-headline">' + good + ' of ' + rounds.length + '</p><p class="gm-note">' + (good === rounds.length ? 'You read the paper. Have you thought of ' + h.link('/join/', 'writing for it') + '?' : 'The stories behind the headlines:') + '</p><ul class="gm-stories">' + rounds.map((x) => '<li>' + h.link(x.article.path, esc(x.article.title)) + '</li>').join('') + '</ul>' : '<p class="gm-note">There are not enough headlines to play with yet.</p>';
        main.hidden = !rounds.length; main.textContent = 'Five more'; say.textContent = '';
        return;
      }
      const ok = answer === r.word;
      body.innerHTML = '<p class="gm-count">Headline ' + (at + 1) + ' of ' + rounds.length + '</p><p class="gm-headline">' + esc(r.before) + (answer ? '<mark class="' + (ok ? 'ok' : 'off') + '">' + esc(r.word) + '</mark>' : '<span class="gm-blank" role="img" aria-label="missing word"></span>') + esc(r.after) + '</p>'
        + '<div class="gm-words">' + r.options.map((w) => '<button type="button" class="button ghost' + (answer ? (w === r.word ? ' ok' : w === answer ? ' off' : '') : '') + '" data-word="' + esc(w) + '"' + (answer ? ' disabled' : '') + '>' + esc(w) + '</button>').join('') + '</div>';
      main.textContent = at < rounds.length - 1 ? 'Next headline' : 'See the score';
      say.innerHTML = answer ? (ok ? 'Right. ' : 'It was “' + esc(r.word) + '”. ') + h.link(r.article.path, 'Read the story') : '';
    }
    const deal = () => { rounds = dealHeadlines(h.articles, Math.floor(Math.random() * 1e6) + 1); at = 0; good = 0; answer = ''; draw(); };
    body.onclick = (e) => { const b = e.target.closest('[data-word]'); if (!b || answer) return; answer = b.getAttribute('data-word'); if (answer === rounds[at].word) good++; draw(); main.focus({ preventScroll: true }); };
    main.onclick = () => { if (at >= rounds.length) { deal(); return; } at++; answer = ''; draw(); };
    deal();
    return () => {};
  }

  const PLAY = { 'in-order': playInOrder, 'fresh-ice': playFreshIce, suzie: playSuzie, 'missing-word': playMissingWord };
  let stop = null;
  /** After a page is drawn: ends the last game, and starts the one on this page, if there is one. h: { articles, link }. */
  function wake(doc, h) {
    if (stop) { stop(); stop = null; }
    const box = doc.querySelector('[data-game]');
    if (box) stop = PLAY[box.getAttribute('data-game')](box, doc, h);
  }

  global.GovernorGames = { GAMES: GAMES, HISTORY: HISTORY, RINKS: RINKS, band: band, page: page, wake: wake, dealHistory: dealHistory, makeRink: makeRink, FLIGHT: FLIGHT, dealFlight: dealFlight, fly: fly, dealHeadlines: dealHeadlines };
})(typeof window !== 'undefined' ? window : globalThis);
