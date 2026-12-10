/**
 * The unified legal standard as the gates read it (LEGAL-STANDARD-ROLLOUT-1, 10 Dec 2026): the ONE constant src/data/legal-standard.json (a byte copy
 * of fpt-platform/config/legal-standard.json) and the site's choice of companies (`SITE_STANDARD_BLOCKS` of src/data/legal.js, read from its source).
 * Used by check-entity-line (source), check-routes and check-line-edges --dist (the built pages) and smoke-live (a served deployment).
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
export const STANDARD_FILE = path.join(ROOT, 'src/data/legal-standard.json');
export const STANDARD = JSON.parse(readFileSync(STANDARD_FILE, 'utf8'));
const legal = readFileSync(path.join(ROOT, 'src/data/legal.js'), 'utf8');
const m = legal.match(/SITE_STANDARD_BLOCKS = \[([^\]]*)\]/);
if (!m) throw new Error('src/data/legal.js: SITE_STANDARD_BLOCKS not found');
export const SITE_BLOCKS = [...m[1].matchAll(/'([a-z]+)'/g)].map((x) => x[1]);

/** every old entity wording — none may stand in the source or on a page: the old line's own phrases, the company's Arabic name, the old Arabic address,
 *  and the first edition's «Fiper Global LLC FZ». The NAME «Fiper Global L.L.C-FZ» is the standard's own since v2 (the trade licence's form) — not old wording. */
export const OLD_ENTITY = [/Fiper Global LLC FZ/, /ذ\.م\.م/, /غراندستاند/, /Operating the Fiper Pro Traders/, /المشغّل لبرنامج/, /registration no\. 2422384/, /registered in the Meydan Free Zone/];

/** the footer measure of a legal language: [part, text] in the order drawn — the opening paragraph, then each of the site's companies (its lines, a space between) */
export const footerParts = (l) => [['intro', STANDARD[l].intro], ...SITE_BLOCKS.map((k) => { const b = STANDARD[l].blocks.find((x) => x.key === k); if (!b) throw new Error(`legal standard: no block «${k}»`); return [k, b.lines.join(' ')]; })];
/** the full measure of a legal language: [part, text] — the opening paragraph, then every country's block (its name, then its lines) */
export const fullParts = (l) => [['intro', STANDARD[l].intro], ...STANDARD[l].blocks.map((b) => [b.key, [b.country, ...b.lines].join(' ')])];

const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (inner) => decode(inner.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
/** the parts a rendered page draws inside its `data-legal-standard="<measure>"` element: [part, text] — null when the element is not there exactly once */
export const renderedParts = (html, measure) => {
  const open = [...html.matchAll(new RegExp(`<(div|section)\\b[^>]*data-legal-standard="${measure}"[^>]*>`, 'g'))];
  if (open.length !== 1) return null;
  const from = open[0].index + open[0][0].length;
  const out = []; const re = /<(p|li)\b[^>]*data-legal-standard-part="([a-z]+)"[^>]*>([\s\S]*?)<\/\1>/g; re.lastIndex = from;
  const stop = html.indexOf('data-legal-standard="', from);                       // the next measure on the page (About carries the full one and the footer's)
  for (let x = re.exec(html); x && (stop < 0 || x.index < stop); x = re.exec(html)) out.push([x[2], text(x[3])]);
  return out;
};
/** problems of a page against a measure of the standard (empty = letter for letter, in order, nothing more) */
export const standardProblems = (html, measure, l) => {
  const want = measure === 'footer' ? footerParts(l) : fullParts(l); const got = renderedParts(html, measure);
  if (!got) return [`the ${measure} measure of the legal standard is not on the page exactly once`];
  const out = [];
  if (got.length !== want.length) out.push(`${got.length} parts of the ${measure} measure (expected ${want.length})`);
  want.forEach(([k, t], i) => { const g = got[i]; if (!g || g[0] !== k) out.push(`part ${i + 1} is «${g ? g[0] : 'missing'}» (expected «${k}»)`); else if (g[1] !== t) out.push(`«${k}» is not the standard's text letter for letter`); });
  for (const re of OLD_ENTITY) if (re.test(html)) out.push(`old entity wording ${re} on the page`);
  return out;
};
/** the Latin the ARABIC standard itself writes — its wholly Latin lines (company names, and the addresses the owner's text keeps in Latin letters) and the
 *  registration codes inside its Arabic lines (a licence number, a free-zone number: a Latin word that carries a digit). The language sweep allows exactly
 *  these on an Arabic page, read from the constant and never retyped (longest first, so «Fiper Global MAU» is taken before «Fiper Global»). */
const AR_LINES = STANDARD.ar.blocks.flatMap((b) => b.lines);
const HAS_ARABIC = /[\u0600-\u06FF]/;
export const STANDARD_LATIN_ON_ARABIC = [...new Set([
  ...AR_LINES.filter((x) => !HAS_ARABIC.test(x)),
  ...AR_LINES.filter((x) => HAS_ARABIC.test(x)).flatMap((x) => x.match(/[A-Za-z][A-Za-z0-9/]*\d[A-Za-z0-9/]*/g) || []),
])].sort((a, b) => b.length - a.length);
