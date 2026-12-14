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
  /** A string of lights hung under the sections, swag by swag. */
  function lights() {
    const swags = 10, span = 124, sag = 19, each = 5;
    const y = (t) => 5 + sag * 4 * t * (1 - t);
    let wire = '', bulbs = '';
    range(swags).forEach((s) => {
      const x0 = s * span;
      wire += 'M' + x0 + ' 5Q' + (x0 + span / 2) + ' ' + (5 + sag * 2) + ' ' + (x0 + span) + ' 5';
      range(each).forEach((b) => {
        const t = (b + 0.5) / each, n = s * each + b;
        const lean = (0.5 - t) * -26;
        bulbs += '<g class="bulb c' + (n % 4) + '" style="--d:' + f1(chance(n) * 4) + 's" transform="translate(' + f1(x0 + span * t) + ' ' + f1(y(t)) + ') rotate(' + f1(lean) + ')">'
          + '<circle class="glow" cy="10" r="13"/><rect x="-2.2" y="-1" width="4.4" height="4.6" rx="0.8" fill="#26382f"/><path class="glass" d="M0 3.4C3.7 3.4 4.6 7.2 3.6 10.4 2.8 13 1.2 15.4 0 16.4-1.2 15.4-2.8 13-3.6 10.4-4.6 7.2-3.7 3.4 0 3.4Z"/><path d="M-1.6 6.2C-2.2 7.6-2 9.2-1.5 10.4" stroke="#fff" stroke-width="0.9" stroke-linecap="round" fill="none" opacity="0.75"/></g>';
      });
    });
    return '<div class="xm-lights" aria-hidden="true"><svg viewBox="0 0 1240 46" preserveAspectRatio="xMidYMin slice" focusable="false"><path d="' + wire + '" fill="none" stroke="#26382f" stroke-width="1.5"/>' + bulbs + '</svg></div>';
  }

  /** A small ornament beside each section's name. */
  const ICONS = {
    news: '<path d="M12 4.2c-3.5 0-5.4 2.6-5.6 5.9-.2 3.4-.9 5-2.2 6.5h15.6c-1.3-1.5-2-3.1-2.2-6.5-.2-3.3-2.1-5.9-5.6-5.9z" fill="#d9a441"/><path d="M4.2 16.6h15.6" stroke="#a87722" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="19.4" r="1.9" fill="#a87722"/><path d="M12 4.4c-1.6-2.6-4.4-2.6-4.4-.9 0 1.5 2.6 1.7 4.4.9zM12 4.4c1.6-2.6 4.4-2.6 4.4-.9 0 1.5-2.6 1.7-4.4.9z" fill="#b3202f"/>',
    opinion: '<path d="M11.6 13.4C8.800 8.300 4.700 7.500 2.300 9.100c1.500.6 1.700 1.700 1.400 2.900 1.500-.1 2.300.6 2.500 1.800 1.900-1.100 3.800-1 5.400-.4z" fill="#1f5a43"/><path d="M12.400 13.400c2.800-5.100 6.900-5.900 9.300-4.300-1.500.6-1.700 1.700-1.400 2.900-1.500-.1-2.300.6-2.500 1.800-1.900-1.100-3.800-1-5.400-.4z" fill="#2c7a5b"/><circle cx="9.900" cy="15.900" r="2.300" fill="#c5283a"/><circle cx="14.200" cy="15.900" r="2.300" fill="#b3202f"/><circle cx="12" cy="19" r="2.300" fill="#9b1b30"/>',
    arts: '<path d="M12 1.800l2.900 6.500 7.100.7-5.400 4.700 1.600 7L12 17l-6.200 3.700 1.600-7L2 9l7.100-.7z" fill="#d9a441"/><path d="M12 1.800V17l6.200 3.700-1.600-7L22 9l-7.100-.7z" fill="#c08a2c"/>',
    sports: '<path d="M6.200 4h6v5.600l5.900 2c1.700.6 2.300 1.600 2.300 3.200v1.400H6.200z" fill="#b3202f"/><rect x="5.400" y="2.800" width="7.600" height="3" rx="1.400" fill="#fff" stroke="#9fb0ba" stroke-width="0.700"/><path d="M8.600 16.200v3.200M17.200 16.200v3.200M4.600 19.500h14.200c1.600 0 2.600-.8 2.700-2.200" fill="none" stroke="#6f8593" stroke-width="1.500" stroke-linecap="round"/><path d="M12.400 8.200l2.400-.9M12.600 10.200l2.500-.6" stroke="#fff" stroke-width="1" stroke-linecap="round"/>',
    'humor-fun': '<g stroke="#b5703a" stroke-width="4.300" stroke-linecap="round"><path d="M6 11.800h12M12 11.800L8.800 19.400M12 11.800l3.200 7.600"/></g><circle cx="12" cy="6.200" r="3.700" fill="#b5703a"/><rect x="9.700" y="9" width="4.600" height="6.400" rx="1.600" fill="#b5703a"/><g fill="#fff"><circle cx="10.700" cy="5.700" r=".65"/><circle cx="13.300" cy="5.700" r=".65"/><circle cx="12" cy="11.300" r=".7"/><circle cx="12" cy="13.700" r=".7"/></g><path d="M10.600 7.400c.8.8 2 .8 2.800 0M4.900 10.400v2.800M19.100 10.400v2.800" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"/>',
    people: '<path d="M7.400 15.800V8.400c0-3 1.900-5.200 4.500-5.200s4.500 2.200 4.500 5.200v1.500c1.100-1.500 2.900-1.700 3.700-.7.800 1 .4 2.300-.6 3.300l-3.100 3.300z" fill="#1f5a43"/><rect x="6.300" y="15.400" width="11.200" height="5" rx="2" fill="#fff" stroke="#9fb0ba" stroke-width="0.800"/><path d="M11.900 6.400v5M9.700 7.600l4.400 2.600M14.100 7.600l-4.400 2.600" stroke="#fff" stroke-width="1" stroke-linecap="round"/>',
    'school-culture': '<circle cx="12" cy="11.600" r="7" fill="none" stroke="#1f5a43" stroke-width="4.600"/><circle cx="12" cy="11.600" r="7" fill="none" stroke="#2f8263" stroke-width="4.600" stroke-dasharray="2.200 2.900"/><g fill="#c5283a"><circle cx="6.600" cy="7.600" r="1.200"/><circle cx="17.600" cy="7.900" r="1.200"/><circle cx="5.500" cy="13.700" r="1.200"/><circle cx="18.400" cy="14" r="1.200"/><circle cx="12" cy="4.500" r="1.200"/></g><path d="M12 18.200c-2.200-2.200-5-1.500-4.400.4.500 1.600 3 1.200 4.400-.4zm0 0c2.200-2.200 5-1.500 4.400.4-.5 1.600-3 1.200-4.400-.4zm-.4.300l-1.700 4M12.400 18.500l1.700 4" fill="#b3202f" stroke="#b3202f" stroke-width="1" stroke-linejoin="round"/>',
  };
  const ornament = (slug) => (ICONS[slug] ? '<svg class="xm-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONS[slug] + '</svg>' : '');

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

    function card(day) {
      const a = stories[day - 1];
      if (!a) return '';
      const pics = h.coverImages(a);
      const names = h.authorsOf(a);
      return '<p class="xm-date">' + (day === 25 ? 'Christmas Day' : day === 24 ? 'Christmas Eve' : 'December ' + day) + '</p>'
        + (pics.length ? '<a class="xm-photo" href="' + h.esc(h.url(a.path)) + '" data-route="' + h.esc(a.path) + '" target="_top" tabindex="-1" aria-hidden="true">' + h.coverMedia(pics, '(min-width: 1024px) 420px, 100vw', 'alt="" decoding="async"') + '</a>' : '')
        + '<h3>' + h.link(a.path, h.esc(a.title)) + '</h3>'
        + '<p class="xm-dek">' + h.esc(h.summary(a, pics.length ? 150 : 330)) + '</p>'
        + '<p class="meta">' + (names.length ? 'By ' + h.byline(names) + '<span class="sep"></span>' : '') + h.formatDate(a.publishedAt, 'short') + '</p>'
        + h.link(a.path, 'Read the story', ' class="xm-read"');
    }

    const pane = '<span class="xm-glass"><i></i><i></i><i></i><i></i></span>';
    function windowButton(day) {
      const on = day <= lit, a = stories[day - 1];
      return '<button type="button" class="xm-window' + (on ? ' lit' : '') + (day === lit ? ' today' : '') + '" data-day="' + day + '" style="--d:' + f1(chance(day) * 3) + 's"' + (on ? '' : ' aria-disabled="true"')
        + ' aria-label="' + h.esc('December ' + day + (on ? (a ? ': ' + a.title : '') : ', not lit yet')) + '">' + pane + '<span class="xm-num">' + day + '</span><span class="xm-candle"></span><span class="xm-wreath"></span></button>';
    }

    const roof = '<svg class="xm-roof" viewBox="0 0 640 168" aria-hidden="true" focusable="false">'
      + '<g class="xm-smoke" fill="none" stroke="#c9d6dd" stroke-width="5" stroke-linecap="round"><path d="M136 34c-10-10 9-15 0-27"/><path d="M505 34c10-10-9-15 0-27"/></g>'
      + '<g fill="#7c3a35"><rect x="116" y="46" width="40" height="72"/><rect x="484" y="46" width="40" height="72"/></g><g stroke="#5f2926" stroke-width="1.500"><path d="M116 60h40M116 72h40M116 84h40M484 60h40M484 72h40M484 84h40M136 46v14M128 60v12M146 60v12M136 72v12M504 46v14M496 60v12M514 60v12M504 72v12"/></g>'
      + '<path d="M109 50c0-9 8-12 14-10 5-7 18-7 23-1 8-2 17 2 17 11zM477 50c0-9 8-12 14-10 5-7 18-7 23-1 8-2 17 2 17 11z" fill="#fff"/>'
      + '<g><rect x="286" y="50" width="68" height="46" fill="#dfe8ec"/><path d="M286 56h68M286 64h68M286 72h68M286 80h68M286 88h68" stroke="#b9c9d1" stroke-width="1"/><path d="M302 92V72a18 18 0 0 1 36 0v20z" fill="#ffd77e" stroke="#24473a" stroke-width="3"/><path d="M320 54v38M302 76h36" stroke="#24473a" stroke-width="2"/><path d="M276 52L320 18l44 34z" fill="#2c4453"/><path d="M272 54c4-7 12-8 18-14 10-9 20-24 30-24s20 15 30 24c6 6 14 7 18 14-8 5-14-1-21 1-8 3-16-3-27-2s-18 5-27 2c-8-3-13 4-21-1z" fill="#fff"/><path d="M320 16V4" stroke="#d9a441" stroke-width="2.500"/></g>'
      + '<polygon class="xm-star" points="320,-12 323.500,-3.800 332.400,-3 325.700,2.900 327.700,11.600 320,7 312.300,11.600 314.300,2.900 307.600,-3 316.500,-3.800" fill="#ffe08a"/>'
      + '<path d="M14 160L92 92h456l78 68z" fill="#2c4453"/>'
      + '<path d="M2 163c4-12 17-14 26-24 18-18 38-44 62-50 40-9 82 3 122-2 36-4 70 4 108 1 40-3 76 5 112 0 40-5 88-6 120 4 24 8 42 30 60 47 9 9 22 12 26 24-14 9-26-3-40 1-13 4-22 6-34 1-15-6-26 5-42 3-16-3-24-8-40-3-18 5-30 5-46-1-14-5-28 6-44 3-18-3-26-7-44-2-16 5-30 4-44-1s-28 6-44 3c-18-3-30-8-46-2-14 5-30 4-42-1-16-6-28 5-42 2-16-3-24-7-38-2-12 4-22-1-30-1z" fill="#fff"/><path d="M60 138c60-26 120-18 190-22 80-5 160 4 240 0 40-2 74 6 96 26" fill="none" stroke="#d9e5eb" stroke-width="5" stroke-linecap="round" opacity="0.900"/></svg>';
    const door = '<div class="xm-porch"><span class="xm-bush" aria-hidden="true"></span><span class="xm-lantern" aria-hidden="true"></span>'
      + '<button type="button" class="xm-door' + (lit >= 25 ? ' lit' : '') + '" data-day="25"' + (lit >= 25 ? '' : ' aria-disabled="true"') + ' aria-label="' + (lit >= 25 ? 'The front door, December 25' : 'The front door, opens December 25') + '"><svg viewBox="0 0 120 150" aria-hidden="true" focusable="false"><path d="M6 40L60 8l54 32z" fill="#e9f0f3"/><path d="M0 42c6-9 14-8 22-14C36 18 48 4 60 4s24 14 38 24c8 6 16 5 22 14-10 5-18-1-30 1s-20-3-30-2-20 5-30 2-20 4-30-1z" fill="#fff"/><path d="M14 42h92v108H14z" fill="#e3ecef"/><path d="M14 42h10v108H14zM96 42h10v108H96z" fill="#fff"/><path class="xm-fan" d="M32 70a28 20 0 0 1 56 0z"/><path d="M60 50v20M44 54l8 16M76 54l-8 16" stroke="#e3ecef" stroke-width="2"/><rect x="32" y="73" width="56" height="77" fill="#a51d2f"/><path d="M39 81h18v26H39zM63 81h18v26H63zM39 115h18v28H39zM63 115h18v28H63z" fill="none" stroke="#7c1322" stroke-width="2"/><circle cx="82" cy="111" r="2.600" fill="#ffd977"/><circle cx="60" cy="97" r="13" fill="none" stroke="#1f5a43" stroke-width="8"/><circle cx="60" cy="97" r="13" fill="none" stroke="#348a69" stroke-width="8" stroke-dasharray="3.500 5"/><path d="M60 111c-5-5-11-3-9 1 2 3 7 2 9-1zm0 0c5-5 11-3 9 1-2 3-7 2-9-1z" fill="#ffd977"/></svg></button>'
      + '<span class="xm-lantern" aria-hidden="true"></span><span class="xm-bush" aria-hidden="true"></span></div>';

    function calendar() {
      if (!stories[0]) return '';
      const all = lit >= 24;
      const stars = range(46).map((i) => '<i style="left:' + f1(chance(i) * 100) + '%;top:' + f1(chance(i + 60) * 62) + '%;--s:' + f1(1 + chance(i + 120) * 1.8) + 'px;--d:' + f1(chance(i + 7) * 5) + 's"></i>').join('');
      const ground = '<svg class="xm-ground" viewBox="0 0 1600 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><path d="M0 92C180 40 360 74 560 82s420-46 640-30 280 26 400 8v130H0z" fill="#a9c0cc"/>'
        + pine(58, 122, 104, '#1c3a2e', true) + pine(148, 112, 76, '#234737', true) + pine(1470, 110, 82, '#234737', true) + litPine(1548, 124, 116, '#1c3a2e')
        + '<path d="M0 118c220-34 420-6 640-6s380-30 600-12 240 18 360 4v86H0z" fill="#dfeaf0"/><path d="M0 148c260-26 520 6 800-2s540-22 800-2v46H0z" fill="#fcfbf7"/></svg>';
      return '<section class="xm-calendar" aria-labelledby="xm-head"><div class="xm-sky" aria-hidden="true">' + stars + '<span class="xm-moon"></span></div>' + ground + '<canvas class="xm-flurry" aria-hidden="true"></canvas>'
        + '<div class="wrap xm-scene"><div class="xm-side"><p class="xm-kicker">An Advent calendar from the archive</p><h2 id="xm-head">Twenty-four windows</h2>'
        + '<p class="xm-intro">' + (lit >= 25 ? 'Every window is lit and the front door is open. Catch up on any story you missed.' : all ? 'The last window is lit. The front door opens tomorrow.' : 'One more lights up every morning until Christmas Eve. Choose a lit window to read the story behind it.') + '</p>'
        + '<div class="xm-card" data-card aria-live="polite">' + card(first) + '</div></div>'
        + '<div class="xm-house">' + roof + '<div class="xm-facade"><div class="xm-windows">' + range(24).map((i) => windowButton(i + 1)).join('') + '</div>' + door + '</div></div></div></section>';
    }

    const toggle = (on) => '<button type="button" class="xm-toggle" data-decorations="' + (on ? 'off' : 'on') + '">' + (on ? 'Take down the decorations' : 'Put up the Christmas decorations') + '</button>';

    return {
      quiet: quiet, lights: lights, ornament: ornament, trees: trees, calendar: calendar, toggle: toggle,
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
    let w = 0, h = 0, flakes = [], running = true, visible = true, last = 0, frame = 0, scroll = global.scrollY || 0;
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
      if (!visible || global.document.hidden) { last = t; return; }
      const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
      const now = global.scrollY || 0, moved = opts.parallax ? (now - scroll) * 0.35 : 0; scroll = now;
      ctx.clearRect(0, 0, w, h);
      flakes.forEach((f) => {
        f.y += f.v * dt - moved * (0.2 + f.z); f.p += dt * 0.9;
        if (f.y > h + 10 || f.y < -10) { f.y = ((f.y + 10) % (h + 20) + h + 20) % (h + 20) - 10; f.x = Math.random() * w; } // round to the other side, still spread out after a long jump
        ctx.globalAlpha = opts.faint + f.z * (opts.strong - opts.faint);
        const x = f.x + Math.sin(f.p) * f.sway;
        ctx.beginPath();
        if (!opts.crystals) { ctx.fillStyle = opts.colour; ctx.arc(x, f.y, f.r, 0, 6.283); ctx.fill(); return; }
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
    let watch = null;
    if (global.IntersectionObserver && !opts.parallax) { watch = new global.IntersectionObserver((e) => { visible = e[0].isIntersecting; }); watch.observe(canvas); }
    frame = global.requestAnimationFrame(step);
    return () => { running = false; global.cancelAnimationFrame(frame); global.removeEventListener('resize', size); if (watch) watch.disconnect(); };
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
    stops.push(snowfall(sky, { colour: '#7f9fb5', area: reading ? 42000 : 24000, most: reading ? 26 : 56, small: 3, big: 6.5, faint: 0.28, strong: 0.62, parallax: true, crystals: true }));
    const flurry = doc.querySelector('.xm-flurry');
    if (flurry) stops.push(snowfall(flurry, { colour: '#ffffff', area: 7200, most: 170, small: 0.8, big: 2.7, faint: 0.35, strong: 0.95 }));

    const cardBox = doc.querySelector('[data-card]');
    if (!cardBox) return;
    const buttons = Array.from(doc.querySelectorAll('[data-day]'));
    const opened = (store.get('governor-windows-' + SEASON.year) || '').split(',').filter(Boolean);
    const mark = (day) => buttons.forEach((b) => {
      const n = Number(b.getAttribute('data-day'));
      b.classList.toggle('open', n === day); b.setAttribute('aria-pressed', n === day ? 'true' : 'false');
      b.classList.toggle('seen', opened.indexOf(String(n)) >= 0);
    });
    mark(Math.max(1, season.litDays));
    buttons.forEach((b) => b.addEventListener('click', () => {
      const day = Number(b.getAttribute('data-day'));
      if (b.getAttribute('aria-disabled') === 'true') {
        b.classList.remove('wait'); void b.offsetWidth; b.classList.add('wait');
        const old = cardBox.querySelector('.xm-wait'); if (old) old.remove();
        cardBox.insertAdjacentHTML('afterbegin', '<p class="xm-wait">' + (day === 25 ? 'The front door opens on Christmas Day.' : 'That window lights up on December ' + day + '.') + '</p>');
        return;
      }
      if (opened.indexOf(String(day)) < 0) { opened.push(String(day)); store.set('governor-windows-' + SEASON.year, opened.join(',')); }
      cardBox.innerHTML = season.card(day);
      cardBox.classList.remove('turn'); void cardBox.offsetWidth; cardBox.classList.add('turn');
      mark(day);
      const box = cardBox.getBoundingClientRect();
      if (box.top > global.innerHeight - 120 || box.bottom < 80) cardBox.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' });
    }));
  }

  global.GovernorChristmas = { SEASON: SEASON, CALENDAR: CALENDAR, active: active, daysLit: daysLit, countdown: countdown, quiet: quiet, create: create, wake: wake, on: on };
})(typeof window !== 'undefined' ? window : globalThis);
