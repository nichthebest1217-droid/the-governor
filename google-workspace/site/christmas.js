/*
 * The Governor at Christmas: the decorations the website wears in December.
 *
 * They come down by themselves after the last day below, so nothing has to be undone. To bring them
 * back another year, change SEASON and run node scripts/build-gas.ts. app.js asks this
 * file for each decoration (create) and wakes the moving ones after a page is drawn (wake). Without
 * this file, or outside the dates, the website is its usual self.
 *
 * Stories about a loss are never decorated (quiet), and readers can put the decorations away.
 * Styles: src/styles/christmas.css. Masthead: scripts/christmas-nameplate.mjs.
 */
(function (global) {
  'use strict';

  const SEASON = { first: '2026-12-01', last: '2027-01-01', year: 2026 };

  /** Stories about a death or a loss keep the paper's usual look, whoever writes the next one. */
  const QUIET_IDS = ['2026-05-12-remembering-fafa', '2026-10-30-a-funeral', '2026-11-17-youth-loss-and-our-connections'];
  const QUIET_TITLE = /\b(remembering|in memoriam|in memory|in loving memory|obituary|funeral|loss|mourning|grief|grieving|tribute|vigil)\b/i;
  const quiet = (article) => !!article && (QUIET_IDS.indexOf(article.id) >= 0 || QUIET_TITLE.test(article.title || ''));

  const pad = (n) => (n < 10 ? '0' : '') + n;
  const dayKey = (date) => date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  const active = (now) => { const k = dayKey(now); return k >= SEASON.first && k <= SEASON.last; };
  function countdown(now) {
    const k = dayKey(now);
    if (k > SEASON.year + '-12-31') return 'Happy New Year';
    if (k > SEASON.year + '-12-25') return 'Happy holidays';
    const left = k < SEASON.year + '-12-01' ? 25 : 25 - now.getDate();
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

  /** A pine 100 units tall standing on 0,0: boughs that widen and droop a little. */
  function pine(w) {
    const tiers = 5, at = (i) => w * Math.pow(i / tiers, 0.85), y = (i) => -100 + 92 * i / tiers;
    let right = 'M0 -100', left = '';
    range(tiers).forEach((n) => {
      const i = n + 1, last = i === tiers, half = at(i), next = last ? half * 0.12 : half * 0.52, up = last ? 0 : 2.5;
      right += 'Q' + f1(half * 0.35) + ' ' + f1(y(i) - 7) + ' ' + f1(half) + ' ' + f1(y(i)) + 'L' + f1(next) + ' ' + f1(y(i) - up);
      left = 'L' + f1(-next) + ' ' + f1(y(i) - up) + 'L' + f1(-half) + ' ' + f1(y(i)) + 'Q' + f1(-half * 0.35) + ' ' + f1(y(i) - 7) + ' ' + (n === 0 ? '0 -100' : f1(-at(n) * 0.52) + ' ' + f1(y(n) - 2.5)) + left;
    });
    return right + 'V0H' + f1(-w * 0.12) + left + 'Z';
  }

  /**
   * The scene on top of the footer. In a clearing in the Byfield woods the paper's two lions trim the tree, between the
   * Little Red School House (1763) and the Moseley Chapel (1964), with Governor Dummer built of snow in his three-cornered
   * hat. Drawn at one size and wide enough for any screen: the middle shows, the woods run on to both sides.
   */
  function scene() {
    const deep = '#14231c', green = '#1f5a43', red = '#9b1b30', brass = '#d9a441', ink = '#141312', mid = 2600, ground = 196;
    const use = (n, x, y, size, fill) => '<use href="#xm-pine' + n + '" transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + f1(size / 100 * 100) / 100 + ')" fill="' + fill + '"/>';
    let woods = '', far = '';
    range(150).forEach((i) => { const x = i * 35 + chance(i + 200) * 20; far += use(i % 3, x, ground + 2, 30 + chance(i + 300) * 34, '#c6d0c9'); });
    range(146).forEach((i) => {
      const x = i * 36 - 10 + chance(i) * 22, off = Math.abs(x - mid);
      if (off > 395) woods += use(i % 3, x, ground + 8, (44 + chance(i + 9) * 66) * Math.min(1, 0.55 + (off - 395) / 420), deep);
    });
    // the tree: flat boughs, two strings of beads, ornaments
    const tree = '<g transform="translate(' + mid + ' ' + (ground + 3) + ')"><g transform="scale(1.62)"><path d="' + pine(33) + '" fill="' + green + '"/></g>'
      + '<path d="M-21 -104Q2 -92 19 -110M-33 -71Q2 -54 31 -76M-43 -38Q0 -18 43 -42" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>'
      + [[-8, -122, red], [9, -101, brass], [-16, -84, brass], [12, -80, '#fff'], [-2, -71, red], [-26, -52, '#fff'], [22, -56, red], [2, -45, brass], [-36, -24, red], [-12, -24, brass], [14, -20, '#fff'], [35, -24, brass]].map((o, i) => '<circle' + (o[2] === brass ? ' class="spark" style="--d:' + f1(chance(i) * 3) + 's"' : '') + ' cx="' + o[0] + '" cy="' + o[1] + '" r="3.6" fill="' + o[2] + '"/>').join('')
      + '<polygon points="0,-182 4.100,-170.600 16.200,-170.300 6.600,-162.900 10,-151.200 0,-158.100 -10,-151.200 -6.600,-162.900 -16.200,-170.300 -4.100,-170.600" fill="' + brass + '"/>'
      + '<g><path d="M-50 -15h22v15h-22z" fill="' + red + '"/><path d="M-41 -15h4v15h-4z" fill="#fff"/><path d="M28 -11h26v11H28z" fill="#fff" stroke="' + ink + '" stroke-width="1"/><path d="M39 -11h4v11h-4z" fill="' + red + '"/></g></g>';
    const art = (global.GovernorChristmasArt || {}).lion || '';
    const lions = art ? '<image href="' + art + '" x="' + (mid - 188) + '" y="' + (ground - 97) + '" width="139" height="100"/><image href="' + art + '" width="139" height="100" transform="translate(' + (mid + 188) + ' ' + (ground - 97) + ') scale(-1 1)"/>' : '';
    const school = '<g transform="translate(' + (mid - 330) + ' ' + (ground + 2) + ')"><path d="M44 -66V-84h11v18z" fill="' + red + '"/><path d="M42 -84q1 -5 8 -5t8 5z" fill="#fff" stroke="' + ink + '" stroke-width="1"/><path class="xm-puff" d="M50 -93c-5 -6 5 -8 0 -15" fill="none" stroke="#a9b3ac" stroke-width="2" stroke-linecap="round"/>'
      + '<rect x="0" y="-42" width="99" height="42" fill="' + red + '"/><path d="M-8 -41L10 -69h79l18 28z" fill="#fff" stroke="' + ink + '" stroke-width="1.200" stroke-linejoin="round"/>'
      + '<g fill="' + brass + '" stroke="#fff" stroke-width="2"><rect x="10" y="-32" width="13" height="16"/><rect x="28" y="-32" width="13" height="16"/><rect x="60" y="-32" width="13" height="16"/><rect x="78" y="-32" width="13" height="16"/></g><path d="M16.500 -32v16M34.500 -32v16M66.500 -32v16M84.500 -32v16" stroke="#fff" stroke-width="1"/><path d="M45 0v-31h10V0z" fill="#fff"/></g>';
    const chapel = '<g transform="translate(' + (mid + 268) + ' ' + (ground + 2) + ')" stroke="' + ink + '" stroke-width="1.200" stroke-linejoin="round"><path d="M34 -98L39.500 -158 45 -98z" fill="#fff"/><path d="M29 -98h21v22H29zM25 -76h29v20H25z" fill="#fff"/><path d="M0 0v-40L39.500 -66 79 -40V0z" fill="#fff"/><path d="M-6 -38L39.500 -69 85 -38" fill="none" stroke-width="2.400"/>'
      + '<g fill="' + brass + '"><path d="M36 -82v-7a3.500 3.500 0 0 1 7 0v7z"/><path d="M10 -10v-16a5 5 0 0 1 10 0v16zM59 -10v-16a5 5 0 0 1 10 0v16z"/></g><path d="M32 0v-22a7.500 7.500 0 0 1 15 0V0z" fill="' + red + '"/></g>';
    const governor = '<g transform="translate(' + (mid + 222) + ' ' + (ground + 3) + ')" stroke="' + ink + '" stroke-width="1.200" stroke-linejoin="round" stroke-linecap="round"><path d="M-15 -24L-30 -36M15 -24L29 -37" fill="none" stroke-width="1.800"/><circle cy="-14" r="16" fill="#fff"/><circle cy="-36" r="11" fill="#fff"/>'
      + '<path d="M-17 -45C-8 -53 -5 -56 0 -56S8 -53 17 -45C10 -42 5 -44 0 -44S-10 -42 -17 -45Z" fill="' + ink + '"/><path d="M-10 -29q10 6 20 0l1 4q-11 7 -22 0zM4 -25l3 12 5 -2 -3 -11z" fill="' + red + '" stroke="none"/><path d="M1 -35l9 2 -9 1z" fill="' + brass + '" stroke="none"/><g fill="' + ink + '" stroke="none"><circle cx="-4" cy="-38" r="1.400"/><circle cx="3" cy="-38" r="1.400"/><circle cy="-16" r="1.500"/><circle cy="-9" r="1.500"/></g></g>';
    return '<div class="xm-scene" role="img" aria-label="Two lions in Santa hats trim a Christmas tree in the snow, between the Little Red School House and the chapel, beside a snowman in Governor Dummer’s hat"><svg width="5200" height="236" viewBox="0 0 5200 236" focusable="false"><defs>'
      + [31, 27, 35].map((w, i) => '<path id="xm-pine' + i + '" d="' + pine(w) + '"/>').join('') + '</defs>' + far + woods + school + chapel + tree + lions + governor
      + '<path d="M0 206Q400 190 900 202T1800 200 2300 196 2900 197 3500 203 4300 196 5200 204V236H0z" fill="#fff"/><path d="M0 222Q500 212 1100 220T2200 217 3100 221 4200 215 5200 221V237H0z" fill="' + deep + '"/></svg></div>';
  }

  // ---- what app.js asks for ----------------------------------------------------------------
  function create(h, now) {
    const toggle = (on) => '<button type="button" class="xm-toggle" data-decorations="' + (on ? 'off' : 'on') + '">' + (on ? 'Take down the decorations' : 'Put up the Christmas decorations') + '</button>';
    const art = global.GovernorChristmasArt || {};
    return {
      quiet: quiet, lights: lights, scene: scene, toggle: toggle, countdown: countdown(now),
      /** The masthead: drawn into the page itself (GovernorChristmasArt in Page.html), so it needs no other address. */
      nameplate: (alt) => '<img class="np np-full" src="' + (art.nameplate || '') + '" width="2480" height="280" alt="' + h.esc(alt) + '" decoding="async"><img class="np np-word" src="' + (art.wordmark || '') + '" width="1200" height="164" alt="' + h.esc(alt) + '" decoding="async">',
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
  /** After a page is drawn: dresses or undresses it and starts the snow. redraw() draws the page again. */
  function wake(doc, page, redraw) {
    stops.forEach((s) => s()); stops = [];
    doc.documentElement.classList.toggle('xmas', page.festive);
    doc.documentElement.classList.toggle('xmas-reading', page.festive && page.kind === 'article');
    doc.querySelectorAll('[data-decorations]').forEach((b) => b.addEventListener('click', () => { choose(b.getAttribute('data-decorations') === 'on'); redraw(); }));
    if (page.festive && !sky) { sky = doc.createElement('canvas'); sky.className = 'xm-snow'; sky.setAttribute('aria-hidden', 'true'); doc.body.insertBefore(sky, doc.body.firstChild); }
    if (sky) sky.hidden = !page.festive;
    if (!page.festive) return;
    const reading = page.kind === 'article';
    stops.push(snowfall(sky, { colour: '#7f9fb5', area: reading ? 42000 : 24000, most: reading ? 26 : 56, small: 3, big: 6.5, faint: 0.28, strong: 0.62 }));
  }

  global.GovernorChristmas = { SEASON: SEASON, active: active, countdown: countdown, quiet: quiet, create: create, wake: wake, on: on };
})(typeof window !== 'undefined' ? window : globalThis);
