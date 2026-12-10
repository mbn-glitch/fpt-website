#!/usr/bin/env node
/**
 * Line-edge gate (design office re-check R3, 12 Nov 2026 — office decision ق-115: no text separator at a line edge). A SOURCE gate: it cannot see where a line
 * breaks, it makes the break impossible — the browser measurement stays with `npm run check:lang` and the office's probes.
 *   source (in `npm run check`):
 *     a) WEBL-D31 — in the six locale files a «·» separator is glued to BOTH neighbours with U+00A0 («share · a payout»): a plain space beside it
 *        lets the dot start or end a line (the after-funding line on 390 / 768 / 1366, the Turkish hero action on 320 / 360).
 *     b) WEBL-D30 — no value starts with «·» (the fee note «· frais uniques» fell under the price and its line began with the separator; the note is its own
 *        line now and carries no separator).
 *   --dist (in `npm run check:dist`, after a build):
 *     c) LEGAL-STANDARD-ROLLOUT-1 (10 Dec 2026; it replaced WEBL-D16's dashes of the old entity line) — every pre-rendered page draws the footer measure of the
 *        unified legal standard once (`data-entity-line`), letter for letter and in order, with no dash inside it; the About pages draw the full measure too.
 * The gate proves itself on its own samples at every run.
 *   node scripts/check-line-edges.mjs [--dist] → PASS / FAIL (exit 1)
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { standardProblems, renderedParts } from './lib/legal-standard.mjs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = process.argv.includes('--dist');
const NBSP = ' ';
const failures = [];

// ── a) + b) the «·» separator in the locale values ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const dotProblems = (v) => {
  const out = [];
  if (/^\s*·/.test(v)) out.push('starts with «·»');
  for (const m of v.matchAll(/·/g)) {
    if (m.index === 0) continue;
    if (v[m.index - 1] !== NBSP || v[m.index + 1] !== NBSP) out.push(`«·» at ${m.index} is not glued with U+00A0 on both sides`);
  }
  return out;
};
{
  const REFUSED = ['· one-time', 'After funding: 80 % share · a payout', `share${NBSP}· a payout`, `share ·${NBSP}a payout`, 'Değerlendirmeye başlayın · en düşük {{fee}}'];
  const ALLOWED = ['one-time', `share${NBSP}·${NBSP}a payout every {{cycle}} days${NBSP}·${NBSP}{{range}}`, 'No separator here.'];
  const broken = [...REFUSED.filter((t) => !dotProblems(t).length).map((t) => `not refused: «${t}»`), ...ALLOWED.filter((t) => dotProblems(t).length).map((t) => `refused: «${t}»`)];
  if (broken.length) { console.error('check-line-edges: FAIL — the «·» rule no longer holds on its own samples'); for (const x of broken) console.error(`  ${x}`); process.exit(1); }
}
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [[`${p}${k}`, v]]));
let values = 0;
for (const l of ['en', 'ar', 'fr', 'es', 'pt', 'tr']) {
  for (const [k, v] of flat(JSON.parse(readFileSync(path.join(ROOT, 'src/i18n/locales', `${l}.json`), 'utf8')))) {
    if (typeof v !== 'string' || !v.includes('·')) continue;
    values++;
    for (const p of dotProblems(v)) failures.push(`${l}.json ${k}: ${p} — «${v.slice(0, 80)}»`);
    // a «—» inside a sentence is held to the word before it (U+00A0), so it can end a line but never start one (the lead's probe, 12 Nov 2026:
    // eight body sentences began a line with the dash on 320–1440 after the footer line itself was fixed)
    for (const m of v.matchAll(/—/g)) if (m.index > 0 && v[m.index - 1] !== NBSP && v[m.index - 1] !== '\n') failures.push(`${l}.json ${k}: «—» at ${m.index} is not held to the word before it with U+00A0 — «${v.slice(Math.max(0, m.index - 30), m.index + 20)}»`);
  }
}

// ── c) the unified legal standard on the rendered pages (LEGAL-STANDARD-ROLLOUT-1, 10 Dec 2026 — it replaced the old entity line and its dashes) ──────────
// every pre-rendered page draws the footer measure once, letter for letter and in order; the About pages draw the full measure too; the standard's text
// carries no dash, so nothing of it can start a line with one — a dash appearing inside it is refused.
{
  const sample = '<div data-entity-line="true" data-legal-standard="footer"><p data-legal-standard-part="intro">X</p></div>';
  if (!standardProblems(sample, 'footer', 'en').length) { console.error('check-line-edges: FAIL — a changed wording of the legal standard is not refused'); process.exit(1); }
}
let pages = 0; let fulls = 0;
if (DIST) {
  const dist = path.join(ROOT, 'dist');
  if (!existsSync(dist)) { console.error('check-line-edges: dist/ missing — run the build first'); process.exit(1); }
  const walk = (d, out = []) => { for (const e of readdirSync(d)) { const p = path.join(d, e); if (statSync(p).isDirectory()) walk(p, out); else if (e.endsWith('.html')) out.push(p); } return out; };
  for (const f of walk(dist)) {
    const html = readFileSync(f, 'utf8');
    if (!/data-prerendered=/.test(html)) continue;                       // the SPA shell and other static documents carry no footer
    const lang = (/<html[^>]*\slang="([a-z]{2})/i.exec(html) || [])[1]; const l = lang === 'ar' ? 'ar' : 'en';
    if ((html.match(/data-entity-line/g) || []).length !== 1) { failures.push(`${path.relative(ROOT, f)}: ${(html.match(/data-entity-line/g) || []).length} legal-standard footers (expected 1)`); continue; }
    pages++;
    for (const p of standardProblems(html, 'footer', l)) failures.push(`${path.relative(ROOT, f)}: legal standard (footer) — ${p}`);
    for (const [k, t] of renderedParts(html, 'footer') || []) if (/[—–]/.test(t)) failures.push(`${path.relative(ROOT, f)}: a dash inside «${k}» of the legal standard`);
    if (/data-legal-standard="full"/.test(html)) { fulls++; for (const p of standardProblems(html, 'full', l)) failures.push(`${path.relative(ROOT, f)}: legal standard (full) — ${p}`); }
  }
  if (!pages) failures.push('no pre-rendered page with the legal standard was found in dist/');
  if (fulls < 6) failures.push(`the full measure of the legal standard stands on ${fulls} pages (expected the six About pages)`);
}
if (failures.length) { console.error(`check-line-edges: FAIL (${failures.length})`); for (const x of failures.slice(0, 60)) console.error(`  ${x}`); process.exit(1); }
console.log(`check-line-edges: PASS (ق-115 — ${values} locale values with «·»: glued with U+00A0 on both sides, none starts with it${DIST ? `; ${pages} rendered pages: the footer measure of the legal standard once, letter for letter; ${fulls} with the full measure` : ''})`);
