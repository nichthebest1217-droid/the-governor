// Reading a print issue's PDF and splitting it into articles (scripts/lib/pdf-read.ts and
// issue-split.ts; the publisher runs the same code as Issue.gs). Checked against Issue I, whose 14
// articles were typed in by hand from the same PDF.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { unzlibSync, zlibSync } from 'fflate';
import { openPdf } from '../scripts/lib/pdf-read.ts';
import { splitIssue, articleHtml, parseByline, guessCategory, coverRow, type IssueArticle, type ArticleImage, type Block } from '../scripts/lib/issue-split.ts';
import type { PdfPage, PictureLook } from '../scripts/lib/pdf-read.ts';
import { p, readJson } from '../scripts/lib/util.ts';

const zlib = { inflate: (d: Uint8Array) => unzlibSync(d), deflate: (d: Uint8Array) => zlibSync(d) };
const bytes = new Uint8Array(readFileSync(p('public/issues/2026-27-issue-1.pdf')));
let reads = 0;
const pdf = openPdf({ size: bytes.length, read: (a, b) => { reads++; return bytes.slice(a, b); } }, zlib);
const split = splitIssue(pdf);
const plain = (a: IssueArticle) => a.blocks.map((b) => (b.type === 'p' ? b.runs.map((r) => r.text).join('') : b.type === 'list' ? b.items.map((i) => i.map((r) => r.text).join('')).join(' ') : b.type === 'lines' ? b.lines.map((l) => l.map((r) => r.text).join('')).join(' ') : '')).join(' ');
const words = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').match(/[a-z0-9']+/g) ?? [];
/** The share of words two texts have in common, in order (longest common subsequence). */
function agreement(a: string[], b: string[]) {
  const row = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let prev = 0;
    for (let j = 1; j <= b.length; j++) { const t = row[j]; row[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(row[j], row[j - 1]); prev = t; }
  }
  return row[b.length] / Math.max(a.length, b.length);
}

test('the PDF reader: letters, fonts, pictures and rules, reading the file in pieces', () => {
  assert.equal(pdf.pageCount, 6);
  assert.equal(pdf.info.Title, 'The Governors Issue 1');
  const page = pdf.page(1);
  assert.equal(page.glyphs.length, 5122);
  assert.ok(page.glyphs.some((g) => g.font === 'OldStandard-Bold' && Math.round(g.size) === 16 && g.bold), 'headlines are bold');
  assert.ok(page.glyphs.some((g) => g.font === 'OldStandard-Italic' && g.italic), 'bylines are italic');
  assert.ok(page.rules.some((r) => r.x1 - r.x0 > 600), 'the rules between stacked articles are found');
  assert.ok(reads < 200, 'the file is read in pieces, not all at once');
  const photo = page.images.find((im) => im.width === 435 && im.height === 326)!;
  const file = pdf.image(photo.id)!;
  assert.ok(file.mime === 'image/png' || file.mime === 'image/jpeg');
  assert.deepEqual([file.width, file.height], [435, 326]);
  if (file.mime === 'image/png') assert.deepEqual(Array.from(file.bytes.slice(0, 4)), [137, 80, 78, 71]);
});

test('the PDF reader tells what a picture looks like: a photo, a meme, a puzzle', () => {
  const look = (page: number, width: number, height: number) => {
    const im = pdf.page(page).images.find((x) => x.width === width && x.height === height)!;
    return { mime: pdf.image(im.id)!.mime, look: pdf.look(im.id)! };
  };
  const near = (a: number, b: number, what: string) => assert.ok(Math.abs(a - b) <= 0.015, `${what}: ${a} is not about ${b}`);
  // The expected numbers were measured with another decoder (Pillow).
  const photo = look(3, 1313, 876);
  assert.equal(photo.mime, 'image/jpeg');
  assert.deepEqual([photo.look.clear, photo.look.lettering], [0, 0]);
  near(photo.look.flat, 0.31, 'a JPEG photo, its tones spread out');
  const meme = look(6, 468, 391);
  assert.equal(meme.mime, 'image/jpeg');
  near(meme.look.lettering, 0.179, 'the white capitals of a JPEG meme');
  near(meme.look.flat, 0.55, 'still a photo under them');
  const raw = look(1, 350, 527);
  assert.equal(raw.mime, 'image/png');
  near(raw.look.lettering, 0.203, 'a meme kept as raw pixels');
  const puzzle = look(5, 738, 543);
  assert.ok(puzzle.look.flat > 0.85 && puzzle.look.lettering > 0.3, 'a word search: letters on flat white');
  assert.equal(pdf.look(999999), null, 'nothing to look at');
});

test('Issue I: every article, its writers and its print order, word for word as typed in by hand', () => {
  assert.deepEqual([split.id, split.title, split.date], ['2026-27-issue-1', 'Issue I, 2026⁠–⁠27', '2026-10-09']);
  const archive = readJson<any>(p('google-workspace/import/archive.json'));
  const typed = archive.articles.filter((a: any) => a.issueId === '2026-27-issue-1');
  assert.equal(split.articles.length, typed.length);
  const files = readdirSync(p('src/content/articles')).filter((f) => f.startsWith('2026-10-09'));
  for (const a of split.articles) {
    const match = typed.find((t: any) => t.title === a.title);
    assert.ok(match, 'found in the archive: ' + a.title);
    assert.deepEqual(a.authors.map((n) => n.replace(/ '\d\d$/, '')), match.authors.map((s: string) => archive.authors[s].name), a.title);
    const file = files.find((f) => readFileSync(p('src/content/articles', f), 'utf8').includes(`title: ${JSON.stringify(a.title)}`))!;
    const md = readFileSync(p('src/content/articles', file), 'utf8').split(/^---$/m).slice(2).join('---').replace(/!\[[^\]]*\]\([^)]*\)/g, '');
    assert.ok(agreement(words(plain(a)), words(md)) >= 0.99, a.title + ' matches the typed text');
  }
  assert.deepEqual(split.articles.map((a) => a.order), split.articles.map((_, i) => i + 1));
  assert.equal(split.articles[0].title, 'The New and Improved Weight Room');
  assert.ok(split.articles.find((a) => a.title.startsWith('From the Editors'))!.editorial);
});

test('Issue I: pictures go with their articles, captions included; puzzles and comics stay in the PDF', () => {
  const pics = (title: string) => split.articles.find((a) => a.title === title)!.blocks.flatMap((b) => (b.type === 'image' ? [b.image] : b.type === 'row' ? b.images : []));
  assert.equal(pics('The New and Improved Weight Room')[0].caption, 'Coach KK, class of 2021');
  assert.equal(pics('New Teacher, New Perspective')[0].caption, 'Mr. Adams', 'a caption naming the person ties the photo to the article about him, across a rule');
  assert.match(pics('No Days Off: How Govs Football is Turning The Program Around')[0].caption!, /^Highlights Porter Lalime/, 'a caption beside the photo');
  assert.equal(pics('New Policy on Cellphones').length, 0, 'the meme behind a vertical rule is not the article\'s photo');
  assert.equal(pics('From the Editors: Buzzing First Week Back!').length, 0, 'the comic credited to its artist is not part of the editorial');
  assert.equal(pics('Teachers & Their Summer Breaks').length, 2, 'small photos count; small cut-out decorations do not');
  assert.equal(pics('The Staff Art Show').length, 4, 'the skateboards in the grid of the show\'s pieces, under its own text');
  assert.equal(pics('Dummer Cup 2026!').length, 0, 'not the next article\'s, across the gutter');
  assert.ok(split.skipped.some((s) => /MAD LIB/.test(s)));
  assert.ok(split.skipped.includes('10 pictures that are not photos (memes, puzzles, comics, clip art) left in the PDF: pages 1, 2, 5, 6'), split.skipped.join(' | '));
  assert.ok(!split.skipped.some((s) => /ADD BY HAND/.test(s)), 'no photo is left over');
  assert.ok(split.contributors.includes("DK Rhee '28"));
});

test('photos printed about the same size share the cover, side by side; one clearly larger is the cover alone', () => {
  const first = (title: string) => split.articles.find((a) => a.title === title)!.blocks[0];
  const summer = first('Teachers & Their Summer Breaks');
  assert.equal(summer.type, 'row', 'two small photos printed side by side');
  assert.deepEqual(summer.type === 'row' && summer.images.map((im) => Math.round(im.x0)), [290, 400], 'left to right, as printed');
  const art = first('The Staff Art Show');
  assert.equal(art.type === 'row' && art.images.length, 2, 'the two large photos; the smaller third one stays in the text');
  assert.ok(art.type === 'row' && art.images[0].y0 < art.images[1].y0, 'stacked photos: the top one first');
  assert.equal(first('The New and Improved Weight Room').type, 'image');
  const im = (x0: number, y0: number, w: number, h: number, caption: string | null = null): ArticleImage => ({ page: 1, id: x0 * 1000 + y0, caption, x0, y0, x1: x0 + w, y1: y0 + h, width: w * 3, height: h * 3 });
  const cast = im(522, 255, 226, 151, '26-27 Fall Drama Cast'), tech = im(522, 448, 226, 151, '26-27 Fall Drama Tech');
  assert.deepEqual(coverRow([tech, cast]), [cast, tech], 'equal photos stacked in print: both, the top one on the left');
  assert.deepEqual(coverRow([cast, im(522, 448, 226, 151)]), [cast], 'only one has a caption: no risk of a caption under the wrong photo');
  assert.deepEqual(coverRow([im(80, 700, 160, 160, 'A'), im(310, 700, 170, 160, 'B'), im(550, 700, 180, 160, 'C'), im(80, 900, 160, 160, 'D')]).map((x) => x.caption), ['A', 'B', 'C'], 'at most three');
  const big = im(529, 782, 202, 258);
  assert.deepEqual(coverRow([im(529, 619, 202, 142), big, im(529, 1060, 204, 136)]), [big], 'a photo nearly twice the size of the others leads alone');
});

test('the Doc for an article: headline, byline, paragraphs with bold, pictures with captions', () => {
  const a = split.articles.find((x) => x.title === 'The New and Improved Weight Room')!;
  const html = articleHtml(a, (im) => (im.caption ? 'data:image/png;base64,AAAA' : null));
  assert.match(html, /^<html><head><meta charset="utf-8"><\/head><body><h1>The New and Improved Weight Room<\/h1>\n<p[^>]*>By Parker Baker '27<\/p>/);
  assert.match(html, /<img src="data:image\/png;base64,AAAA" alt="Coach KK, class of 2021">[\s\S]*<em>Coach KK, class of 2021<\/em>/);
  assert.match(html, /If you’ve been to the weight room this year, you might notice/);
  const behind: IssueArticle = { title: 'Behind the Scenes', authors: ["Nicholas Zhuo '27"], page: 6, order: 12, editorial: false, poem: false, gallery: false, category: 'Arts', words: 3, blocks: [
    { type: 'row', images: [{ page: 6, id: 1, caption: '26-27 Fall Drama Cast', x0: 0, y0: 0, x1: 1, y1: 1, width: 615, height: 411 }, { page: 6, id: 2, caption: '26-27 Fall Drama Tech', x0: 0, y0: 0, x1: 1, y1: 1, width: 1133, height: 756 }] },
    { type: 'p', runs: [{ text: 'This fall, Govs continues its tradition.' }] }] };
  const row = articleHtml(behind, (x) => 'data:image/png;base64,P' + x.id);
  assert.match(row, /<p[^>]*><span style="font-weight:normal;font-style:normal"><img src="data:image\/png;base64,P1" alt="26-27 Fall Drama Cast"> <img src="data:image\/png;base64,P2" alt="26-27 Fall Drama Tech"><\/span><\/p>\n<p[^>]*><em>26-27 Fall Drama Cast<\/em><\/p>\n<p[^>]*><em>26-27 Fall Drama Tech<\/em><\/p>\n<p[^>]*>This fall/, 'together in one paragraph, at full size, then each caption in order');
  const evil: IssueArticle = { title: '<b>x</b>', authors: ['A <i>B</i>'], page: 1, order: 1, editorial: false, poem: false, gallery: false, category: 'News', words: 2, blocks: [{ type: 'p', runs: [{ text: '<script>alert(1)</script>' }] }] };
  assert.ok(!/<script>|<b>x|<i>B/.test(articleHtml(evil, () => null)), 'text from the PDF is escaped');
});

test('names, sections and lists', () => {
  assert.deepEqual(parseByline("LORELAI BLUME ‘27, DK RHEE '28 and MAROFA ’28", {}), ["Lorelai Blume '27", "DK Rhee '28", "Marofa '28"]);
  assert.deepEqual(parseByline('By JAMES MCGONAGILL', {}), ['James McGonagill']);
  assert.deepEqual(parseByline('PARKER BAKER ‘27', { 'parker baker': 'Parker Baker' }), ["Parker Baker '27"]);
  assert.equal(guessCategory('Boys Varsity Soccer Midseason Review', 'the team won'), 'Sports');
  assert.equal(guessCategory('Introducing Mr. Carney', 'he teaches history'), 'People');
  assert.equal(guessCategory('Three Activity Controversy: Is the Rule Outdated?', 'I think we should'), 'Opinion');
});

// ---------------------------------------------------------------------------------------------
// A made-up issue set like Issue III (November 2026), for what Issue I does not have: a headline set
// in italics like a byline, a caption on two lines, a word in italics inside a justified line, a
// work credited to its artist inside the article about it, and pictures below other articles' text.
const BODY = 'TimesNewRomanPSMT';
/** Blank pages with a header, and the ways to set text on them as Canva does. */
function press(count: number, label: string, date: string) {
  let bt = 0;
  const pages: PdfPage[] = Array.from({ length: count }, (_, i) => ({ number: i + 1, width: 792, height: 1224, glyphs: [], images: [], rules: [{ x0: 52, x1: 740, y: 60 }], vrules: [] }));
  /** One text object from x on baseline y: letters half an em wide, spaces `space` wide. Returns where it ends. */
  const put = (p: PdfPage, text: string, x: number, y: number, font: string, size: number, space = 0.25 * size) => {
    bt++;
    for (const ch of text) {
      const w = ch === ' ' ? space : 0.5 * size;
      p.glyphs.push({ text: ch, font, bold: /Bold/.test(font), italic: /Italic/.test(font), size, x, y, w, bt });
      x += w;
    }
    return x;
  };
  /** Text centred on cx. */
  const centred = (p: PdfPage, text: string, cx: number, y: number, font: string, size: number) => {
    const spaces = (text.match(/ /g) || []).length;
    put(p, text, cx - ((text.length - spaces) * 0.5 + spaces * 0.25) * size / 2, y, font, size);
  };
  /** A line of text justified to the column's width (a paragraph's last line is not). */
  const justified = (p: PdfPage, text: string, x: number, y: number, width: number, last: boolean) => {
    const spaces = (text.match(/ /g) || []).length;
    put(p, text, x, y, BODY, 11, last || !spaces ? 2.75 : (width - (text.length - spaces) * 5.5) / spaces);
  };
  /** Paragraphs down a column 207 points wide, first lines indented. Returns the next line's baseline. */
  const column = (p: PdfPage, x: number, y: number, paras: string[][]) => {
    paras.forEach((lines) => lines.forEach((t, i) => { justified(p, t, x + (i ? 0 : 15), y, i ? 207 : 192, i === lines.length - 1); y += 15; }));
    return y;
  };
  const filler = (n: number) => Array.from({ length: n }, () => ['Students gathered in the gym to', 'cheer for the teams and to see the', 'games that the seniors planned for', 'everyone on a cold and bright day.', 'It went well.']);
  const head = (p: PdfPage, title: string, byline: string, cx: number, y: number, font = 'OldStandard-Bold', size = 16) => {
    put(p, title, cx - (title.length * size) / 4, y, font, size);
    put(p, byline, cx - (byline.length * 6) / 4, y + 24, 'OldStandard-Italic', 12);
  };
  const picture = (p: PdfPage, id: number, x0: number, y0: number, x1: number, y1: number, width: number, height: number, alpha = false) => { p.images.push({ id, x0, y0, x1, y1, width, height, alpha }); };
  put(pages[0], label, 340, 40, 'OldStandard-Regular', 14);
  put(pages[0], date, 640, 40, 'OldStandard-Regular', 12);
  return { pages, put, centred, justified, column, filler, head, picture };
}
function fakeIssue() {
  const { pages, put, justified, column, filler, head } = press(2, '26-27 Issue III', 'November 17, 2026');
  const [one, two] = pages;
  // A headline set in italics, like the byline under it.
  head(one, 'Girls Cross Country: Success Under the Radar', 'VIV BLAKE ‘27', 400, 90, 'OldStandard-Italic', 12);
  let y = column(one, 52, 140, [['The girls had a very strong season', 'this fall, and they stayed close as a', 'team through every single race.', 'They ran well.']]);
  y = column(one, 52, y, [['The team hopes that students will', 'enroll after the letters go out in', 'March. This is when the power', 'shifts back to students. Their decisions']]);
  // The next line has a word in italics: three text objects on one baseline, the gaps stretched.
  const gap = (207 - 25 * 5.5) / 5;
  put(one, ': the', put(one, 'yield rate', put(one, 'determine the', 52, y, BODY, 11, gap) + gap, y, 'TimesNewRomanPS-ItalicMT', 11, gap), y, BODY, 11, gap);
  justified(one, 'percentage of admitted students who', 52, y + 15, 207, false);
  justified(one, 'enroll.', 52, y + 30, 207, true);
  column(one, 293, 140, filler(2));
  // A photo whose caption runs onto a second line.
  one.images.push({ id: 1, x0: 533, y0: 140, x1: 739, y1: 330, width: 410, height: 615, alpha: false });
  put(one, 'Special Olympics Athlete Posing at The Medal', 540, 342, 'Zarid-Regular', 9);
  put(one, 'Ceremony', 615, 353, 'Zarid-Regular', 9);
  one.rules.push({ x0: 52, x1: 740, y: 600 });
  head(one, 'Governors Governors', 'LANA HARDIN ‘27', 400, 630);
  column(one, 52, 680, filler(2));
  column(one, 293, 680, [['Shakila made two sculptures from', 'the words “crushed cage.” Using the', 'same words, she tried two clays.', 'They worked.']]);
  // A work credited to its artist, inside the article that writes about it.
  one.images.push({ id: 2, x0: 533, y0: 680, x1: 739, y1: 870, width: 505, height: 615, alpha: false });
  put(one, 'Crushed Cage by Shakila ‘29', 580, 882, 'Zarid-Regular', 9);
  // Three articles side by side; under the shortest two, a puzzle and clip art that belong to none of them.
  head(two, 'Pep Rallies', 'LORELAI BLUME ‘27', 155, 90);
  head(two, 'Wrestling', 'DK RHEE ‘28', 396, 90);
  head(two, 'Youth and Loss', 'GAVIN ANDERSON ‘28', 636, 90);
  column(two, 52, 140, filler(10));
  column(two, 293, 140, filler(4));
  column(two, 533, 140, filler(6));
  two.images.push({ id: 3, x0: 292, y0: 480, x1: 510, y1: 700, width: 502, height: 502, alpha: false });
  two.images.push({ id: 4, x0: 567, y0: 640, x1: 713, y1: 737, width: 384, height: 260, alpha: true });
  const looks: Record<number, PictureLook> = { 3: { clear: 0, lettering: 0.35, flat: 0.67 }, 4: { clear: 0.48, lettering: 0, flat: 0.6 } };
  return { pageCount: 2, page: (n: number) => pages[n - 1], look: (id: number) => looks[id] || PHOTO };
}
const PHOTO: PictureLook = { clear: 0, lettering: 0, flat: 0.4 };

test('Issue III: a headline in italics, a caption on two lines, italics in a justified line, a credited work, pictures under other articles', () => {
  const s = splitIssue(fakeIssue());
  const text = (b: Block) => (b.type === 'p' ? b.runs.map((r) => r.text).join('') : '');
  const pics = (a: IssueArticle) => a.blocks.flatMap((b) => (b.type === 'image' ? [b.image] : b.type === 'row' ? b.images : []));
  assert.deepEqual([s.id, s.date], ['2026-27-issue-3', '2026-11-17']);
  assert.deepEqual(s.articles.map((a) => a.title), ['Girls Cross Country: Success Under the Radar', 'Governors Governors', 'Pep Rallies', 'Wrestling', 'Youth and Loss']);
  const xc = s.articles[0];
  assert.deepEqual(xc.authors, ["Viv Blake '27"], 'the headline set like a byline is found by the byline under it');
  assert.equal(pics(xc)[0].caption, 'Special Olympics Athlete Posing at The Medal Ceremony', 'both lines of the caption');
  assert.ok(!xc.blocks.some((b) => /Ceremony/.test(text(b))), 'not a stray line of text');
  const yieldRate = xc.blocks.find((b) => /yield rate/.test(text(b)));
  assert.ok(yieldRate && /Their decisions determine the yield rate: the percentage of admitted students who enroll\.$/.test(text(yieldRate)), 'the words in italics stay in their line');
  assert.ok(yieldRate.type === 'p' && yieldRate.runs.some((r) => r.italic && r.text.trim() === 'yield rate'), 'still in italics');
  assert.equal(pics(s.articles[1])[0]?.caption, 'Crushed Cage by Shakila ‘29', 'the work goes with the article that writes about it');
  assert.deepEqual(s.articles.slice(2).map((a) => pics(a).length), [0, 0, 0], 'a picture under one article\'s column is not its neighbour\'s');
  assert.ok(s.skipped.includes('2 pictures that are not photos (memes, puzzles, comics, clip art) left in the PDF: page 2'), s.skipped.join(' | '));
  // When the pictures cannot be looked at, each is named for an editor instead.
  const blind = splitIssue({ ...fakeIssue(), look: undefined });
  assert.deepEqual(blind.skipped.filter((x) => /^ADD BY HAND/.test(x)).map((x) => /under "([^"]+)"/.exec(x)?.[1]), ['Wrestling', 'Youth and Loss']);
});

// And one set like Issue IV (December 2026) and page 4 of Issue II: photos without captions side by side, a caption under
// a garland, clip art and memes among the text, a photo under another article's column, a small contributors box.
function fakeDecember() {
  const { pages, centred, column, filler, head, picture } = press(4, '26-27 Issue IV', 'December 11, 2026');
  const [one, two, three, four] = pages;
  const looks: Record<number, PictureLook> = {
    11: { clear: 0.53, lettering: 0, flat: 0.92 }, 12: { clear: 0, lettering: 0.14, flat: 0.77 }, 15: { clear: 0.69, lettering: 0, flat: 0.83 },
    16: { clear: 0, lettering: 0.16, flat: 0.29 }, 18: { clear: 0, lettering: 0.08, flat: 0.96 },
  };
  // The concert: its photo, a garland drawn under it (no picture of its own), the caption, then a penguin.
  head(one, 'The Winter Concert', 'NICHOLAS ZHUO ‘27', 396, 90);
  column(one, 52, 140, filler(8));
  column(one, 293, 140, filler(8));
  column(one, 533, 140, filler(2));
  picture(one, 10, 533, 320, 739, 460, 615, 410);
  centred(one, 'Winter concert 2025-2026', 636, 503, 'Zarid-Regular', 9);
  picture(one, 11, 533, 530, 690, 690, 638, 623, true);
  one.rules.push({ x0: 52, x1: 740, y: 760 });
  // The basketball preview: the third column holds a comic strip, then two photos side by side, with no captions.
  head(one, 'Girls and Boys Basketball Preview', 'TEDDY WHIPPLE ‘27', 396, 790);
  column(one, 52, 840, filler(4));
  column(one, 293, 840, filler(4));
  picture(one, 12, 596, 800, 676, 1030, 243, 770);
  picture(one, 13, 529, 1040, 637, 1173, 301, 372);
  picture(one, 14, 649, 1040, 739, 1175, 247, 374);
  // Three profiles side by side: the first opens with a cut-out portrait; under the second, well below its text,
  // a photo that belongs to the third.
  head(two, 'A New Vision', 'PORTER LALIME ‘27', 155, 90);
  head(two, 'Dining Hall', 'PARKER BAKER ‘27', 396, 90);
  head(two, 'Hall of Famer', 'CHASE KRUSKO ‘27', 636, 90);
  picture(two, 15, 60, 130, 250, 280, 336, 336, true);
  column(two, 52, 300, filler(8));
  column(two, 293, 140, filler(6));
  column(two, 533, 140, filler(10));
  picture(two, 17, 293, 620, 500, 900, 352, 469);
  // A meme at the end of an article's column, and a chart in the text of another.
  head(three, 'The Chapel Fiasco', 'LORELAI BLUME ‘27', 155, 90);
  head(three, 'Free Blocks', 'HANNAH BABO ‘27', 396, 90);
  column(three, 52, column(three, 52, 140, filler(4)) + 160, filler(4));
  picture(three, 16, 52, 445, 259, 590, 454, 307);
  picture(three, 18, 293, column(three, 293, 140, filler(8)) - 5, 450, 900, 279, 288);
  // The contributors box: its title is hardly larger than the text, and "Writers" stands far from it.
  head(four, 'Head of School Holidays', 'HANNAH BABO ‘27', 396, 90);
  column(four, 52, 140, filler(6));
  column(four, 293, 140, filler(6));
  four.rules.push({ x0: 52, x1: 740, y: 900 });
  centred(four, 'Contributors', 135, 920, 'OldStandard-Bold', 12);
  centred(four, 'Writers', 338, 962, 'Zarid-Bold', 15);
  ['Parker Baker ’27', 'Porter LaLime ’27', 'Hannah Babo ’27', 'Chase Krusko ’27'].forEach((n, i) => centred(four, n, 338, 978 + 16 * i, 'Zarid-Regular', 15));
  centred(four, 'Editors', 135, 979, 'Zarid-Bold', 16);
  ['Gavin Anderson’28', 'DK Rhee’28'].forEach((n, i) => centred(four, n, 135, 1012 + 17 * i, 'Zarid-Regular', 16));
  centred(four, 'Advisor', 135, 1101, 'Zarid-Bold', 16);
  centred(four, 'Tom Robertson', 135, 1134, 'Zarid-Regular', 16);
  return { pageCount: 4, page: (n: number) => pages[n - 1], look: (id: number) => looks[id] || PHOTO };
}

test('Issue IV: photos side by side, a caption under a garland, clip art, memes, a photo no one can place, the contributors box', () => {
  const s = splitIssue(fakeDecember(), { knownNames: ['Porter Lalime'] });
  const a = (title: string) => s.articles.find((x) => x.title === title)!;
  const ids = (title: string) => a(title).blocks.flatMap((b) => (b.type === 'image' ? [b.image.id] : b.type === 'row' ? b.images.map((im) => im.id) : []));
  assert.deepEqual(s.articles.map((x) => x.title), ['The Winter Concert', 'Girls and Boys Basketball Preview', 'A New Vision', 'Dining Hall', 'Hall of Famer', 'The Chapel Fiasco', 'Free Blocks', 'Head of School Holidays'], 'the contributors box makes no article');
  const concert = a('The Winter Concert').blocks[0];
  assert.deepEqual(concert.type === 'image' && [concert.image.id, concert.image.caption], [10, 'Winter concert 2025-2026'], 'the caption, with a garland between it and the photo');
  assert.ok(!/Winter concert 2025/.test(plain(a('The Winter Concert'))), 'not a stray line of text');
  assert.deepEqual(ids('The Winter Concert'), [10], 'the penguin stays in the PDF');
  const hoops = a('Girls and Boys Basketball Preview').blocks[0];
  assert.deepEqual(hoops.type === 'row' && hoops.images.map((im) => im.id), [13, 14], 'both photos, though only the first is near the text; not the comic strip');
  assert.deepEqual(ids('A New Vision'), [15], 'a cut-out between the headline and the text is the portrait');
  assert.deepEqual([ids('Dining Hall'), ids('Hall of Famer')], [[], []], 'a photo under one article and beside another is not guessed into either');
  assert.deepEqual([ids('The Chapel Fiasco'), ids('Free Blocks')], [[], [18]], 'no meme; a chart in the text stays');
  assert.deepEqual(a('A New Vision').authors, ["Porter Lalime '27"], 'the name as the website spells it, not as the box does');
  assert.deepEqual(s.contributors.slice().sort(), ["Chase Krusko '27", "DK Rhee '28", "Gavin Anderson '28", "Hannah Babo '27", "Parker Baker '27", "Porter LaLime '27"]);
  assert.deepEqual(s.skipped, [
    'ADD BY HAND: the photo on page 2 under "Dining Hall" is in no article, because the page does not show which one it belongs to',
    'Left out of "The Winter Concert" (page 1): a picture that looks like clip art',
    'Left out of "The Chapel Fiasco" (page 3): a picture that looks like a meme',
    '1 picture that is not a photo (memes, puzzles, comics, clip art) left in the PDF: page 1',
  ]);
});
