/**
 * The ONE place for the public origins of the FPT surfaces (FPT-WEBSITE-DOMAIN — owner decisions 18 / 3-ب / 33-أ, 4 Nov 2026).
 *   SITE_ORIGIN  — this public site on the apex: every absolute URL of the site (canonical, hreflang, og:url, og:image, sitemap, robots, JSON-LD).
 *   APP_ORIGIN   — the client application (fpt-platform `apps/client`, FPT_CLIENT_ORIGIN): sign-up, sign-in, the four legal documents.
 *   SUPPORT_EMAIL — the owner's support mailbox (platform setting `support.email`, decision 18): footer, contact page, help centre.
 * `public/sitemap.xml` and `public/robots.txt` are static files that carry SITE_ORIGIN by hand — `scripts/check-site-origin.mjs` refuses any other host there.
 */
export const SITE_ORIGIN = 'https://fptraders.app';
export const APP_ORIGIN = 'https://app.fptraders.app';
export const SUPPORT_EMAIL = 'help@fptraders.app';
export const SUPPORT_MAILTO = `mailto:${SUPPORT_EMAIL}`;

/** The client app speaks Arabic and English only: Arabic pages of the site send to /ar/…, every other language to /en/…. */
export const appLocale = (lang) => (lang === 'ar' ? 'ar' : 'en');

/** The partner referral code the site may carry (`?ref=CODE` on any site URL — the app's middleware turns it into the 90-day `fpt_ref` cookie,
 *  and the cookie is host-only, so the ONLY way a referral survives the hop to `app.` is the query — FPT-DOMAIN-HANDOFF § 5). Same shape as the app's check. */
export const REF_RE = /^[A-Za-z0-9-]{4,32}$/;

/** Sign-up lives in the unified app (the owner's word: account-creation links return to unified; backlog row 92, 18 Dec 2026). Sign-in stays on the client app. */
export const UNIFIED_REGISTER_URL = 'https://my.fiper.io/register';

/** An absolute URL into the client app: `appUrl('/signin', 'ar')` → https://app.fptraders.app/ar/signin, with `?ref=CODE` when a valid code is given.
 *  `/signup` without a partner code goes to the unified app's sign-up (`UNIFIED_REGISTER_URL`, no locale segment); WITH a valid code it stays on
 *  the client app's sign-up with `?ref=CODE`, so the partner keeps the client (until the unified app accepts FPT partner codes). */
export function appUrl(path = '/', lang = 'en', ref = '') {
  const p = path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
  const hasRef = Boolean(ref && REF_RE.test(ref));
  // a visit that carries a partner code signs up on the client app, where the code becomes the partner's attribution — the unified app does not
  // hold the FPT partners yet (8 of 10 have no row there, ops' read of 18 Dec 2026), so sending the code there would lose the partner's client
  const url = p === '/signup' && !hasRef ? UNIFIED_REGISTER_URL : `${APP_ORIGIN}/${appLocale(lang)}${p}`;
  return hasRef ? `${url}?ref=${encodeURIComponent(ref.toUpperCase())}` : url;
}

export const SIGNUP_PATH = '/signup';
export const SIGNIN_PATH = '/signin';
