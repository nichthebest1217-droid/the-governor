/*
 * The Governor at Christmas: the decorations the website wears in December.
 *
 * They come down by themselves after the last day below, so nothing has to be undone. To bring them
 * back another year, change SEASON and CALENDAR, and run node scripts/build-gas.ts. app.js asks this
 * file for each decoration (create) and wakes the moving ones after a page is drawn (wake). Without
 * this file, or outside the dates, the website is its usual self.
 *
 * Stories about a loss are never decorated (quiet), and readers can put the decorations away.
 * Styles: src/styles/christmas.css. Masthead: scripts/christmas-nameplate.mjs.
 */
(function (global) {
  'use strict';

  const SEASON = { first: '2026-12-01', last: '2027-01-01', year: 2026 };

  /** The story behind each window, December 1 to 24, and behind the front door on the 25th. All from the paper's archive. */
  const CALENDAR = [
    '2026-05-12-when-the-storm-hits-inside-govs-winter-operations',
    '2026-05-12-inside-the-legacy-of-girls-jv-puck',
    '2026-05-12-want-a-phd-dr-alex-love-cake-soup-first',
    '2026-10-30-mr-delays-extraordinary-hockey-career',
    '2026-05-12-a-century-of-governors-academy-dorms',
    '2026-05-12-the-mystery-of-gluten-the-hidden-science-of-govs-pizza',
    '2026-10-09-the-staff-art-show',
    '2026-04-28-mice-on-campus-by-jason-li-26',
    '2026-10-30-the-great-chapel-fiasco',
    '2026-05-14-the-ace-of-byfield',
    '2026-05-01-life-and-soule',
    '2026-12-11-the-winter-concert',
    '2026-11-17-mansion-house-is-it-haunted',
    '2026-05-01-the-true-crime-elective',
    '2026-11-17-the-lip-sync-scheduling-challenge',
    '2026-05-12-mamma-mia-behind-the-curtains',
    '2026-10-09-the-animal-kingdom',
    '2026-05-08-1971-the-beginning-of-coeducation-at-govs',
    '2026-05-12-the-golf-simulator-and-the-community',
    '2026-05-01-a-brand-new-dining-hall',
    '2026-05-08-conspiracy-theories-at-govs',
    '2026-05-12-the-history-and-future-of-the-fieldhouse',
    '2026-10-30-behind-the-scenes-of-shes-gonna-be-alright',
    '2026-10-30-more-than-a-game',
    '2026-12-11-the-holiday-season-at-govs',
  ];

  /** Stories about a death or a loss keep the paper's usual look, whoever writes the next one. */
  const QUIET_IDS = ['2026-05-12-remembering-fafa', '2026-10-30-a-funeral', '2026-11-17-youth-loss-and-our-connections'];
  const QUIET_TITLE = /\b(remembering|in memoriam|in memory|in loving memory|obituary|funeral|loss|mourning|grief|grieving|tribute|vigil)\b/i;
  const quiet = (article) => !!article && (QUIET_IDS.indexOf(article.id) >= 0 || QUIET_TITLE.test(article.title || ''));

  const pad = (n) => (n < 10 ? '0' : '') + n;
  const dayKey = (date) => date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  const active = (now) => { const k = dayKey(now); return k >= SEASON.first && k <= SEASON.last; };
  /** How many December days have begun: 0 before the 1st, 25 from Christmas Day on. */
  const daysLit = (now) => { const k = dayKey(now); return k < SEASON.year + '-12-01' ? 0 : k > SEASON.year + '-12-25' ? 25 : now.getDate(); };
  function countdown(now) {
    const k = dayKey(now);
    if (k > SEASON.year + '-12-31') return 'Happy New Year';
    if (k > SEASON.year + '-12-25') return 'Happy holidays';
    const left = 25 - daysLit(now);
    return left === 0 ? 'Merry Christmas' : left === 1 ? 'Christmas is tomorrow' : left + ' days to Christmas';
  }

  /** Repeatable "chance", so a drawing comes out the same on every visit. */
  const chance = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v); };
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const f1 = (n) => n.toFixed(1);

  // ---- drawings ----------------------------------------------------------------------------
  /** A string of lights hung under the sections, swag by swag: always at this size, and long enough for any screen (the middle shows). */
  function lights() {
    const swags = 42, span = 124, sag = 19, each = 5;
    const y = (t) => 5 + sag * 4 * t * (1 - t);
    let wire = '', bulbs = '';
    range(swags).forEach((s) => {
      const x0 = s * span;
      wire += 'M' + x0 + ' 5Q' + (x0 + span / 2) + ' ' + (5 + sag * 2) + ' ' + (x0 + span) + ' 5';
      range(each).forEach((b) => {
        const t = (b + 0.5) / each, n = s * each + b;
        const lean = (0.5 - t) * -26;
        bulbs += '<g class="bulb c' + (n % 4) + '" style="--d:' + f1(chance(n) * 4) + 's" transform="translate(' + f1(x0 + span * t) + ' ' + f1(y(t)) + ') rotate(' + f1(lean) + ')">'
          + '<rect x="-2.2" y="-1" width="4.4" height="4.6" rx="0.8" fill="#26382f"/><path class="glass" d="M0 3.4C3.7 3.4 4.6 7.2 3.6 10.4 2.8 13 1.2 15.4 0 16.4-1.2 15.4-2.8 13-3.6 10.4-4.6 7.2-3.7 3.4 0 3.4Z"/></g>';
      });
    });
    return '<div class="xm-lights" aria-hidden="true"><svg width="' + swags * span + '" height="50" viewBox="0 0 ' + swags * span + ' 50" focusable="false"><path d="' + wire + '" fill="none" stroke="#26382f" stroke-width="1.5"/>' + bulbs + '</svg></div>';
  }

  /** A pine from its tip down: boughs that widen and droop a little. */
  function pine(x, base, height, fill, snowy) {
    const tiers = 5, w = height * 0.3;
    let d = 'M' + f1(x) + ' ' + f1(base - height), back = '', snow = '';
    range(tiers).forEach((i) => {
      const y0 = base - height + height * 0.92 * (i + 1) / tiers, half = w * Math.pow((i + 1) / tiers, 0.85), next = half * 0.52;
      d += 'Q' + f1(x + half * 0.35) + ' ' + f1(y0 - height * 0.07) + ' ' + f1(x + half) + ' ' + f1(y0) + 'L' + f1(x + (i < tiers - 1 ? next : half * 0.12)) + ' ' + f1(y0 - (i < tiers - 1 ? height * 0.025 : 0));
      back = 'L' + f1(x - (i < tiers - 1 ? next : half * 0.12)) + ' ' + f1(y0 - (i < tiers - 1 ? height * 0.025 : 0)) + 'L' + f1(x - half) + ' ' + f1(y0) + 'Q' + f1(x - half * 0.35) + ' ' + f1(y0 - height * 0.07) + ' ' + (i === 0 ? f1(x) + ' ' + f1(base - height) : f1(x - w * Math.pow(i / tiers, 0.85) * 0.52) + ' ' + f1(base - height + height * 0.92 * i / tiers - height * 0.025)) + back;
      if (snowy) snow += 'M' + f1(x - half * 0.94) + ' ' + f1(y0 - 0.5) + 'Q' + f1(x - half * 0.35) + ' ' + f1(y0 - height * 0.085) + ' ' + f1(x - half * 0.05) + ' ' + f1(y0 - height * 0.125) + 'Q' + f1(x - half * 0.3) + ' ' + f1(y0 - height * 0.03) + ' ' + f1(x - half * 0.94) + ' ' + f1(y0 - 0.5) + 'Z';
    });
    return '<path d="' + d + 'V' + f1(base) + 'H' + f1(x - w * 0.12) + 'V' + f1(base - height * 0.08) + back + 'Z" fill="' + fill + '"/>' + (snow ? '<path d="' + snow + '" fill="#eef4f7" opacity="0.85"/>' : '');
  }
  function litPine(x, base, height, fill) {
    const colours = ['#f7c65a', '#e2485a', '#f7c65a', '#7fd0a6', '#fff1c9'];
    const dots = range(17).map((i) => { const t = 0.16 + 0.76 * ((i + 0.5) / 17), half = height * 0.3 * Math.pow(t, 0.85) * 0.74; return '<circle class="spark" style="--d:' + f1(chance(i + 40) * 3) + 's" cx="' + f1(x + half * Math.sin(i * 2.4)) + '" cy="' + f1(base - height + height * 0.92 * t) + '" r="' + f1(1.5 + height * 0.006) + '" fill="' + colours[i % 5] + '"/>'; }).join('');
    const s = height * 0.06, y = base - height - s * 0.2;
    const star = range(10).map((i) => { const r = i % 2 ? s * 0.42 : s, a = -Math.PI / 2 + i * Math.PI / 5; return f1(x + r * Math.cos(a)) + ',' + f1(y + r * Math.sin(a)); }).join(' ');
    return pine(x, base, height, fill, true) + dots + '<polygon points="' + star + '" fill="#ffd977"/>';
  }

  /** The tree line the footer grows out of. */
  function trees() {
    const fill = '#14231c';
    let out = '';
    range(46).forEach((i) => { out += pine(i * 36 - 10 + chance(i) * 22, 121, 34 + chance(i + 9) * 62, fill, false); });
    out += '<path d="M0 121V111C180 105 340 112 520 108S860 104 1040 109 1420 113 1600 107V121Z" fill="' + fill + '"/>';
    return '<div class="xm-trees" aria-hidden="true"><svg viewBox="0 0 1600 120" preserveAspectRatio="xMidYMax slice" focusable="false">' + out + litPine(1010, 121, 112, '#1b3529') + '</svg></div>';
  }

  // ---- the Advent calendar -----------------------------------------------------------------
  /** h: app.js's own helpers, so links, pictures and dates here are the same as everywhere else. */
  function create(h, now) {
    const lit = daysLit(now);
    const spare = h.articles.filter((a) => a.cover && !quiet(a) && CALENDAR.indexOf(a.id) < 0 && a.id.indexOf('2026-12-11') !== 0);
    const stories = CALENDAR.map((id) => h.byId.get(id) || spare.shift() || null);
    const first = Math.max(1, lit);

    const name = (day) => (day === 25 ? 'Christmas Day' : day === 24 ? 'Christmas Eve' : 'December ' + day);
    /** The story of a day: the same card the sections use, with its date where they name the section. */
    const card = (day) => (stories[day - 1] ? '<p class="kicker">' + name(day) + '</p>'
      + h.storyCard(stories[day - 1], { size: 'large', kicker: false, heading: 'h3', dekLength: 260, sizes: '(min-width: 768px) 520px, 100vw' }) : '');

    /** A window, or the front door on the 25th: open once its day has come. */
    function pane(day) {
      const open = day <= lit, a = stories[day - 1];
      return '<button type="button" class="xm-day' + (day === 25 ? ' xm-door' : '') + (open ? ' open' : '') + '" data-day="' + day + '"' + (open ? '' : ' aria-disabled="true"')
        + ' aria-label="' + h.esc(name(day) + (open ? (a ? ': ' + a.title : '') : ', not open yet')) + '">' + day + '</button>';
    }
    // Ink on paper: a roof under snow and two chimneys. The walls, windows and door are the buttons below it.
    const roof = '<svg class="xm-roof" viewBox="0 0 700 134" aria-hidden="true" focusable="false">'
      + '<path class="xm-fill" d="M142 64V22h30v42zM528 64V22h30v42z"/><path class="xm-fill" d="M138 22c0-7 7-9 12-7 5-5 14-4 17 1 5-1 10 1 9 6zM524 22c0-7 7-9 12-7 5-5 14-4 17 1 5-1 10 1 9 6z"/>'
      + '<path class="xm-fill" d="M2 133L92 56h516l90 77z"/><path class="xm-fill" d="M62 84C70 66 82 49 104 47c46-5 92 3 142 0 66-4 132 2 200 0 50-2 104-3 152 1 20 2 32 18 41 36-16 8-30-2-46 3-18 6-34-4-54 1-22 6-40-3-62 2s-42-5-64 0-40 6-62 0-42 4-62 0-40-5-62 1-40-4-58 0-34 4-50-3c-18-6-38 6-57-4z"/></svg>';

    function calendar() {
      if (!stories[0]) return '';
      return '<section class="wrap band xm-calendar" aria-labelledby="xm-head"><div class="band-head"><h2 id="xm-head">Advent Calendar</h2><p class="meta">A story from the archive each day</p></div>'
        + '<div class="feature-split"><div class="feature" data-card aria-live="polite">' + card(first) + '</div>'
        + '<div class="list"><div class="xm-house">' + roof + '<div class="xm-walls">' + range(24).map((i) => pane(i + 1)).join('') + pane(25) + '</div></div>'
        + '<p class="caption" data-caption>' + (lit >= 25 ? 'Every day is open.' : 'Choose a day to read its story. The next one opens tomorrow.') + '</p></div></div></section>';
    }

    const toggle = (on) => '<button type="button" class="xm-toggle" data-decorations="' + (on ? 'off' : 'on') + '">' + (on ? 'Take down the decorations' : 'Put up the Christmas decorations') + '</button>';

    return {
      quiet: quiet, lights: lights, trees: trees, calendar: calendar, toggle: toggle,
      card: card, litDays: lit, countdown: countdown(now),
      /** The masthead: drawn into the page itself (christmas-art in Page.html), so it needs no other address. */
      nameplate: (alt) => '<img class="np np-full" src="' + ((global.GovernorChristmasArt || {}).nameplate || '') + '" width="2480" height="280" alt="' + h.esc(alt) + '" decoding="async"><img class="np np-word" src="' + ((global.GovernorChristmasArt || {}).wordmark || '') + '" width="1200" height="164" alt="' + h.esc(alt) + '" decoding="async">',
    };
  }

  // ---- in the browser ----------------------------------------------------------------------
  const store = {
    get: (k) => { try { return global.localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { global.localStorage.setItem(k, v); } catch (e) { /* a private window: kept until the page is closed */ } },
  };
  let wanted = null;
  /** Whether this reader wants the decorations (yes, until they take them down). */
  const on = () => { if (wanted === null) wanted = store.get('governor-christmas') !== 'off'; return wanted; };
  const choose = (value) => { wanted = value; store.set('governor-christmas', value ? 'on' : 'off'); };

  const still = () => !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /** Falling snow on a canvas. Scrolling carries the near flakes further than the far ones. */
  function snowfall(canvas, opts) {
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx || still()) return () => {};
    let w = 0, h = 0, flakes = [], running = true, last = 0, frame = 0, scroll = global.scrollY || 0;
    const size = () => {
      const box = canvas.getBoundingClientRect(), ratio = Math.min(2, global.devicePixelRatio || 1);
      if (!box.width || !box.height) return;
      w = box.width; h = box.height;
      canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(opts.most, Math.round(w * h / opts.area));
      flakes = range(count).map(() => { const z = Math.random(); return { x: Math.random() * w, y: Math.random() * h, z: z, r: opts.small + z * z * opts.big, v: 14 + z * 34, sway: 8 + Math.random() * 16, p: Math.random() * 6.28 }; });
    };
    const step = (t) => {
      if (!running) return;
      frame = global.requestAnimationFrame(step);
      if (global.document.hidden) { last = t; return; }
      const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
      const now = global.scrollY || 0, moved = (now - scroll) * 0.35; scroll = now;
      ctx.clearRect(0, 0, w, h);
      flakes.forEach((f) => {
        f.y += f.v * dt - moved * (0.2 + f.z); f.p += dt * 0.9;
        if (f.y > h + 10 || f.y < -10) { f.y = ((f.y + 10) % (h + 20) + h + 20) % (h + 20) - 10; f.x = Math.random() * w; } // round to the other side, still spread out after a long jump
        ctx.globalAlpha = opts.faint + f.z * (opts.strong - opts.faint);
        const x = f.x + Math.sin(f.p) * f.sway;
        ctx.beginPath();
        ctx.strokeStyle = opts.colour; ctx.lineWidth = 0.7 + f.z * 0.6;
        for (let arm = 0; arm < 6; arm++) {
          const a = f.p * 0.35 + arm * 1.0472, cx = Math.cos(a), sy = Math.sin(a);
          ctx.moveTo(x, f.y); ctx.lineTo(x + cx * f.r, f.y + sy * f.r);
          if (f.z < 0.45) continue;
          const bx = x + cx * f.r * 0.58, by = f.y + sy * f.r * 0.58, b = f.r * 0.34;
          ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + 0.9) * b, by + Math.sin(a + 0.9) * b);
          ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - 0.9) * b, by + Math.sin(a - 0.9) * b);
        }
        ctx.stroke();
      });
    };
    size();
    global.addEventListener('resize', size);
    frame = global.requestAnimationFrame(step);
    return () => { running = false; global.cancelAnimationFrame(frame); global.removeEventListener('resize', size); };
  }

  let stops = [];
  let sky = null;
  /** After a page is drawn: dresses or undresses it, starts the snow and the calendar. redraw() draws the page again. */
  function wake(doc, season, page, redraw) {
    stops.forEach((s) => s()); stops = [];
    doc.documentElement.classList.toggle('xmas', page.festive);
    doc.documentElement.classList.toggle('xmas-reading', page.festive && page.kind === 'article');
    doc.querySelectorAll('[data-decorations]').forEach((b) => b.addEventListener('click', () => { choose(b.getAttribute('data-decorations') === 'on'); redraw(); }));
    if (page.festive && !sky) { sky = doc.createElement('canvas'); sky.className = 'xm-snow'; sky.setAttribute('aria-hidden', 'true'); doc.body.insertBefore(sky, doc.body.firstChild); }
    if (sky) sky.hidden = !page.festive;
    if (!page.festive) return;
    const reading = page.kind === 'article';
    stops.push(snowfall(sky, { colour: '#7f9fb5', area: reading ? 42000 : 24000, most: reading ? 26 : 56, small: 3, big: 6.5, faint: 0.28, strong: 0.62 }));

    const box = doc.querySelector('.xm-calendar [data-card]');
    if (!box) return;
    const days = Array.from(doc.querySelectorAll('[data-day]')), caption = doc.querySelector('[data-caption]'), usual = caption.textContent;
    const mark = (day) => days.forEach((b) => b.setAttribute('aria-pressed', Number(b.getAttribute('data-day')) === day ? 'true' : 'false'));
    mark(Math.max(1, season.litDays));
    days.forEach((b) => b.addEventListener('click', () => {
      const day = Number(b.getAttribute('data-day'));
      if (b.getAttribute('aria-disabled') === 'true') { caption.textContent = day === 25 ? 'The front door opens on Christmas Day.' : 'That one opens on December ' + day + '.'; return; }
      caption.textContent = usual;
      box.innerHTML = season.card(day);
      mark(day);
      const at = box.getBoundingClientRect();
      if (at.bottom < 80 || at.top > global.innerHeight - 120) box.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' });
    }));
  }

  global.GovernorChristmas = { SEASON: SEASON, CALENDAR: CALENDAR, active: active, daysLit: daysLit, countdown: countdown, quiet: quiet, create: create, wake: wake, on: on };
})(typeof window !== 'undefined' ? window : globalThis);
