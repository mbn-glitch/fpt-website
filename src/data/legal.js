/**
 * Legal facts of the public site — every value is copied from the platform's single source of truth (read-only):
 *   fpt-platform/config/legal-standard.json (the unified legal standard), fpt-platform/config/legal.ts (LEGAL.documents),
 *   fpt-platform/config/legal-texts/FPT-LEGAL-RISK.md § 2.1.
 * The site never paraphrases a legal text; what is not published in the platform is not shown here.
 * UX-AUDIT-7 R1 — owner decisions 1–3 (1 Nov 2026); FPT-WEBSITE-DOMAIN — decisions 18 / 3-ب / 33-أ (4 Nov 2026): origins in src/config/site.js.
 */
import { APP_ORIGIN } from '../config/site.js';

/** LEGAL-STANDARD-ROLLOUT-1 (the command centre, 10 Dec 2026, from the owner's orders; the execution manager's word of 10 Dec 2026, 08:16) —
 *  THE ONE CONSTANT of the group's unified legal standard: `legal-standard.json` is a BYTE COPY of fpt-platform/config/legal-standard.json
 *  (sections 1 and 2 of the standard, letter for letter). Nothing of it is retyped or reworded here; the site only chooses WHICH of its parts a
 *  surface draws. It replaces the old entity line (`LEGAL.entity.line`, owner decision 3-ب of 4 Nov 2026) on every page.
 *  Gate: scripts/check-entity-line.mjs — the file's pinned sha256 always, its bytes against the platform checkout when that is present, and no
 *  old entity wording anywhere in src/. */
import STANDARD from './legal-standard.json';
export const LEGAL_STANDARD = { ar: STANDARD.ar, en: STANDARD.en };

/** The company of THIS site's footer, in the standard's own classification (§ 5 ج): fptraders.app in the evaluation phase on simulated accounts — the
 *  United Arab Emirates company. The funded account's company (Mauritius, § 5 أ) stands in the full text on the About page and is NOT drawn in the
 *  footer of every page: this site's rule of 31 Oct 2026 (scripts/check-risk-line.mjs) kept a licence number off it, and adding one to every page is
 *  not this head's to decide — it is one word here when the owner says so. */
export const SITE_STANDARD_BLOCKS = ['uae'];
export const standardBlock = (l, key) => LEGAL_STANDARD[l].blocks.find((b) => b.key === key);

/** THE FOOTER MEASURE (§ 4): the opening paragraph, then the paragraph of the site's company; the link to the full text is the footer's. */
export const standardFooter = (l) => ({ intro: LEGAL_STANDARD[l].intro, companies: SITE_STANDARD_BLOCKS.map((k) => standardBlock(l, k)) });

/** Decision 2 — the simulated-accounts statement under the fixed risk line: Risk Disclosure Statement v1.0 § 2.1, verbatim (config/legal-texts/FPT-LEGAL-RISK.md). */
export const SIMULATED_STATEMENT = {
  ar: 'كل حساب هو حساب محاكاة: تُستمد الأسعار من الأسواق الحقيقية في الوقت الفعلي، أما التنفيذ فيجري بالمحاكاة فقط، ولا يودَع أي مال للعميل ولا يُحتفظ به ولا يُتداول به، ولا يوجد أي مركز مفتوح على الحساب في أي سوق حقيقية.',
  en: 'Every Account is simulated: prices come from real markets in real time, execution is simulated only, no money of the Client is deposited, held or traded, and no position on an Account exists in any real market.',
};

/** AMIR-R1 F21 — the Rules version of an Account is frozen for its whole life: Terms and Conditions § 18.2, verbatim (config/legal-texts/FPT-LEGAL-TERMS.md;
 *  the same sentence in Terms 1.1 and 1.2, and § 6.1 says it of the Evaluation and the Funded Account). It replaces the /challenges warning «… may vary …
 *  Always review your evaluation dashboard for the latest parameters», which contradicted it. Gate: scripts/check-rules-version.mjs. */
export const RULES_VERSION_STATEMENT = {
  ar: 'لا تسري التغييرات على القواعد إلا على الطلبات المقدمة بعد نشرها. ويحتفظ كل حساب، طوال مدته، بإصدار القواعد الساري وقت طلبه.',
  en: 'Changes to the Rules apply only to Orders placed after their publication. Every Account keeps, for its whole life, the Rules version in force at the time of its Order.',
};

/** Decision 3 — the four published FPT documents (client area routes /[locale]/legal/[key] on APP_ORIGIN; Arabic and English exist, every other locale reads the English one). */
const LEGAL_BASE = APP_ORIGIN;
export const LEGAL_DOCS = [
  { key: 'terms', title: { en: 'Terms and Conditions', ar: 'الشروط والأحكام' } },
  { key: 'privacy', title: { en: 'Privacy Policy', ar: 'سياسة الخصوصية' } },
  { key: 'risk', title: { en: 'Risk Disclosure Statement', ar: 'بيان الإفصاح عن المخاطر' } },
  { key: 'refund', title: { en: 'Refund and Cancellation Policy', ar: 'سياسة الاسترداد والإلغاء' } },
];
export const legalUrl = (key, lang) => `${LEGAL_BASE}/${lang === 'ar' ? 'ar' : 'en'}/legal/${key}`;

/** The registered office of the contact page — the United Arab Emirates block of the standard, as it writes it: the company's name and its
 *  «Address: …» line (the block's third line). */
export const registeredOffice = (l) => { const b = standardBlock(l, 'uae'); return { name: b.lines[0], address: b.lines[2] }; };
/** the address alone, for the map link (the English line without its «Address: » label and its closing full stop) */
export const REGISTERED_ADDRESS_QUERY = registeredOffice('en').address.replace(/^Address:\s*/, '').replace(/\.$/, '');

export const localeLegal = (lang) => (lang === 'ar' ? 'ar' : 'en');
