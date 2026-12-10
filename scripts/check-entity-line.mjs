#!/usr/bin/env node
/**
 * Legal-standard gate (LEGAL-STANDARD-ROLLOUT-1 — the command centre, 10 Dec 2026, from the owner's orders; it replaces the entity-line gate of owner
 * decision 3-ب, 4 Nov 2026, and keeps its file name: `npm run check` and the README call it by that name). The site draws ONE legal text — the unified
 * legal standard — from ONE constant, src/data/legal-standard.json, a BYTE COPY of fpt-platform/config/legal-standard.json. No site-specific wording.
 *   - always: the file's sha256 is the pinned one below (pure Node — runs on Vercel);
 *   - when the platform checkout next to this repo carries the constant (../fpt-platform/config/legal-standard.json, read-only; or the path in
 *     FPT_PLATFORM_LEGAL_STANDARD): the two files are the same bytes. A platform checkout that does not carry the constant yet is SAID in the PASS
 *     line (sha256 only) and is not a failure: the pin already holds the bytes;
 *   - always: the companies the site draws exist in the constant with the shape the pages read (a name first; the UAE block's third line its address);
 *   - always: no old entity wording stands anywhere in src/ (the old line's own phrases, the company's Arabic name, the old Arabic address, and the
 *     first edition's «LLC FZ»). The company's NAME «Fiper Global L.L.C-FZ» is the standard's own since v2 and is not old wording.
 * Re-pin the hash ONLY when the standard itself changed in the platform (the owner's text) — copy the file, never retype it.
 *   node scripts/check-entity-line.mjs → PASS / FAIL (exit 1)
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { STANDARD, STANDARD_FILE, SITE_BLOCKS, OLD_ENTITY } from './lib/legal-standard.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PLATFORM = process.env.FPT_PLATFORM_LEGAL_STANDARD || path.join(ROOT, '..', 'fpt-platform', 'config', 'legal-standard.json');
// v2 of the standard (10 Dec 2026 09:24, the owner's word of 09:21): the UAE company's name as its trade licence writes it — «Fiper Global L.L.C-FZ»
const PINNED = 'dad132cf68d834cb0ce7bdd5bb74d5c20c46a773e125e3d524c47c02fcf68627';
const bytes = readFileSync(STANDARD_FILE);
const sha = createHash('sha256').update(bytes).digest('hex');
const failures = [];
if (sha !== PINNED) failures.push(`src/data/legal-standard.json sha256 ${sha.slice(0, 12)}… ≠ pinned ${PINNED.slice(0, 12)}… (the constant changed — re-pin only after the standard changed in fpt-platform/config/legal-standard.json)`);
let compared = 'platform checkout absent — sha256 only';
if (existsSync(PLATFORM)) {
  if (Buffer.compare(readFileSync(PLATFORM), bytes) !== 0) failures.push(`src/data/legal-standard.json is not the bytes of ${PLATFORM}`);
  compared = '= fpt-platform/config/legal-standard.json byte for byte';
} else if (existsSync(path.dirname(PLATFORM))) compared = 'the platform checkout present does not carry the constant yet — sha256 only';
for (const l of ['ar', 'en']) {
  if (!STANDARD[l] || typeof STANDARD[l].intro !== 'string' || !STANDARD[l].intro) { failures.push(`legal-standard.json: ${l}.intro missing`); continue; }
  for (const k of SITE_BLOCKS) {
    const b = STANDARD[l].blocks.find((x) => x.key === k);
    if (!b || b.lines.length < 2) failures.push(`legal-standard.json: ${l} block «${k}» (a company of this site) is missing`);
  }
  const uae = STANDARD[l].blocks.find((x) => x.key === 'uae');
  if (!uae || !(l === 'ar' ? /^العنوان: / : /^Address: /).test(uae.lines[2] || '')) failures.push(`legal-standard.json: ${l} — the UAE block's third line is not its address (the contact page reads it)`);
}
if (!SITE_BLOCKS.length) failures.push('src/data/legal.js: SITE_STANDARD_BLOCKS is empty');
const walk = (d, out = []) => { for (const e of readdirSync(d)) { const p = path.join(d, e); if (statSync(p).isDirectory()) walk(p, out); else if (/\.(jsx?|json|css)$/.test(e)) out.push(p); } return out; };
for (const f of walk(path.join(ROOT, 'src'))) {
  const src = readFileSync(f, 'utf8');
  for (const re of OLD_ENTITY) if (re.test(src)) failures.push(`${path.relative(ROOT, f)}: old entity wording ${re}`);
}
if (failures.length) { console.error(`check-entity-line: FAIL (${failures.length})`); for (const f of failures) console.error(`  ${f}`); process.exit(1); }
console.log(`check-entity-line: PASS (the unified legal standard: src/data/legal-standard.json = pinned sha256; ${compared}; companies of the site: ${SITE_BLOCKS.join(', ')}; no old entity wording in src/)`);
