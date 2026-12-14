// Draws the Christmas nameplate from the paper's usual one: snow settled on the letters, and the Santa hats the lions
// wear in print (Issue IV, December 2026). Run: node scripts/christmas-nameplate.mjs
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
const brand = (f) => fileURLToPath(new URL('../public/brand/' + f, import.meta.url));

/** Repeatable noise: the same snow every time it is drawn. */
const noise = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

/** Snow on every upward-facing edge of the black letters between x0 and x1. */
async function snow(file, x0, x1, lift, most) {
  const { data, info } = await sharp(brand(file)).greyscale().raw().toBuffer({ resolveWithObject: true });
  const black = (x, y) => y >= 0 && y < info.height && data[(y * info.width + x) * info.channels] < 110;
  const segments = [];
  let open = [];
  for (let x = x0; x < x1; x++) {
    const edges = [];
    for (let y = 1; y < info.height - 1; y++) {
      if (!black(x, y) || black(x, y - 1)) continue;
      let run = 0; while (black(x, y + run)) run++;
      let room = 0; while (room < 46 && y - 1 - room >= 0 && !black(x, y - 1 - room)) room++;
      if (run >= 20 && (room >= 44 || y - room <= 1)) edges.push(y);
    }
    const next = [];
    edges.forEach((y) => {
      const s = open.find((o) => Math.abs(o.at(-1).y - y) <= 2.2 && !next.includes(o));
      if (s) { s.push({ x, y }); next.push(s); } else { const fresh = [{ x, y }]; segments.push(fresh); next.push(fresh); }
    });
    open = next;
  }
  const dots = [];
  segments.filter((s) => s.length >= 30).forEach((s, k) => {
    const big = Math.min(most, 5 + s.length * 0.11);
    for (let i = 2; i < s.length - 2; i += 4) {
      const slope = Math.abs(s[Math.min(s.length - 1, i + 7)].y - s[Math.max(0, i - 7)].y) / 14;
      if (slope > 1.25) continue;
      const taper = Math.pow(Math.sin(Math.PI * (i + 1) / s.length), 0.42);
      const r = big * taper * (1 - 0.28 * slope) * (0.8 + 0.36 * noise(k * 31 + Math.floor(i / 12)) );
      if (r > 2.5) dots.push({ x: s[i].x, y: s[i].y + lift - r * 0.3, r });
    }
  });
  const circles = (dx, dy, dr, fill) => `<g fill="${fill}">` + dots.map((d) => `<circle cx="${(d.x + dx).toFixed(1)}" cy="${(d.y + dy).toFixed(1)}" r="${Math.max(0.5, d.r + dr).toFixed(1)}"/>`).join('') + '</g>';
  return circles(0, 0, 2.6, '#8fa8ba') + circles(0, 0, 0, '#d3e0ea') + circles(-0.8, -2.6, -1.6, '#ffffff');
}

/** A Santa hat for the left lion (the right one wears its mirror image). */
const fluff = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const band = Array.from({ length: 12 }, (_, i) => [171 + i * 11.9, 57 - i * 4.75 - 5 * Math.sin(Math.PI * i / 11), 15.5 + 2.4 * noise(i + 3)]);
const puffs = (grow, dy = 0) => band.map(([x, y, r]) => fluff(x.toFixed(1), (y + dy).toFixed(1), (r + grow).toFixed(1))).join('');
const pom = (grow, dy = 0) => Array.from({ length: 9 }, (_, i) => fluff((131 + 13 * Math.cos(i * 0.698)).toFixed(1), (56 + dy + 13 * Math.sin(i * 0.698)).toFixed(1), 11 + grow)).join('') + fluff(131, 56 + dy, 15 + grow);
const HAT = `<defs><linearGradient id="felt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0303c"/><stop offset="0.55" stop-color="#c9182a"/><stop offset="1" stop-color="#96101f"/></linearGradient></defs>
  <path d="M303 2C292 -30 260 -54 222 -51C180 -47 154 -4 128 44L152 56C161 38 170 27 183 20C181 33 178 44 174 56Z" fill="url(#felt)" stroke="#3a0d13" stroke-width="5" stroke-linejoin="round"/>
  <path d="M226 -44C206 -30 192 -6 185 16M250 -40C232 -24 220 -2 214 18M180 -16C170 0 160 18 151 36" fill="none" stroke="#7d0c19" stroke-width="5" stroke-linecap="round" opacity="0.75"/>
  <path d="M214 -42C188 -34 168 -6 152 22" fill="none" stroke="#f2727a" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
  <g fill="#4b4f55">${puffs(3)}${pom(3)}</g><g fill="#cfd6dc">${puffs(0)}${pom(0)}</g><g fill="#ffffff">${puffs(-3.2, -3.4)}${pom(-2.6, -3)}</g>`;

async function draw({ file, out, lead, width, letters, most, hats }) {
  const base = await sharp(brand(file)).metadata();
  const h = base.height + lead;
  const art = `<svg xmlns="http://www.w3.org/2000/svg" width="${base.width}" height="${h}"><g transform="translate(0 ${lead})">`
    + (hats ? `<g>${HAT}</g><g transform="translate(${base.width - 7} 0) scale(-1 1)">${HAT.replace(/<defs>.*<\/defs>/s, '')}</g>` : '')
    + await snow(file, letters[0], letters[1], 1, most) + '</g></svg>';
  const full = await sharp({ create: { width: base.width, height: h, channels: 3, background: '#ffffff' } })
    .composite([{ input: brand(file), left: 0, top: lead }, { input: Buffer.from(art), left: 0, top: 0 }]).png().toBuffer();
  if (hats) await sharp(full).toFile(brand('christmas/nameplate.png')); // full size, for the lion below; not kept
  const info = await sharp(full).resize({ width }).webp({ quality: 82, effort: 6, smartSubsample: true }).toFile(brand(out));
  console.log(out, info.width + 'x' + info.height, Math.round(info.size / 1024) + ' KB');
}
await draw({ file: 'nameplate.webp', out: 'christmas/nameplate.webp', lead: 72, width: 2480, letters: [600, 3200], most: 17, hats: true });
await draw({ file: 'wordmark.webp', out: 'christmas/wordmark.webp', lead: 26, width: 1200, letters: [0, 2538], most: 17, hats: false });

/** The left lion by himself, hat on, with nothing behind him: he trims the tree in the footer (christmas.js mirrors him for the other side). */
async function lion(out, height) {
  const src = sharp(brand('christmas/nameplate.png')).extract({ left: 0, top: 0, width: 552, height: 429 }).removeAlpha();
  const { data, info } = await src.raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, rgba = Buffer.alloc(w * h * 4), white = (i) => Math.min(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]);
  // Paper is what can be reached from the edge, and any white left inside him below the hat's fur.
  const paper = new Uint8Array(w * h), queue = [];
  const fur = (x, y) => x > 95 && x < 330 && y < 168; // the hat: its outline is grey, so there only clear white counts
  const reach = (i) => { if (!paper[i] && white(i) > (fur(i % w, Math.floor(i / w)) ? 120 : 70)) { paper[i] = 1; queue.push(i); } };
  for (let x = 0; x < w; x++) { reach(x); reach((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { reach(y * w); reach(y * w + w - 1); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!fur(x, y) && white(y * w + x) > 200) reach(y * w + x);
  while (queue.length) { const i = queue.pop(), x = i % w; if (x > 0) reach(i - 1); if (x < w - 1) reach(i + 1); if (i >= w) reach(i - w); if (i < w * (h - 1)) reach(i + w); }
  for (let i = 0; i < w * h; i++) {
    const a = paper[i] ? 255 - white(i) : 255;
    for (let c = 0; c < 3; c++) rgba[i * 4 + c] = a ? Math.max(0, Math.min(255, Math.round((data[i * 3 + c] - (255 - a)) * 255 / a))) : 0;
    rgba[i * 4 + 3] = a < 14 ? 0 : a;
  }
  const file = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).trim().resize({ height }).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(brand(out));
  console.log(out, file.width + 'x' + file.height, Math.round(file.size / 1024) + ' KB');
}
await lion('christmas/lion.webp', 230);
await import('node:fs').then((fs) => fs.unlinkSync(brand('christmas/nameplate.png')));
