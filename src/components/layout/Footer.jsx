import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Logo from '../brand/Logo.jsx';
import RiskLine from '../brand/RiskLine.jsx';
import { localizedPath } from '../../hooks/useLocalizedPath.js';
import { standardFooter, SIMULATED_STATEMENT, LEGAL_DOCS, legalUrl, localeLegal } from '../../data/legal.js';
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from '../../config/site.js';

/**
 * Foot (WEB-VIS-1, design office frame w2, 7 Nov 2026 — kit .foot2): four columns 1.4fr / 1fr / 1fr / 1fr at 13 px / 1.8 in the muted colour — the 26 px lockup,
 * the tagline and the support mailbox (owner decision 18 — `help@fptraders.app`, platform setting `support.email`, as text); «Product» (how it works · sizes and
 * fees · rules · certificates), «Help» (FAQ · help centre · contact); «About» and the partner programme sit under the tagline in the first column, «Legal» (the four FPT documents published in the client area —
 * owner decision 3); then the 12 px legal block: the rights line, the fixed risk line
 * «الاستثمار ينطوي على مخاطر» / "Investing involves risk" (fiper-brand v2.3.4 Q4 / R12 — the kit's paraphrase «التداول ينطوي على مخاطر» is not the decided wording)
 * and the simulated-accounts sentence from the Risk Disclosure Statement § 2.1 (decision 2) — three elements flowing as ONE 12 px paragraph (the kit's legal block) — and under them the footer measure of the unified legal standard (LEGAL-STANDARD-ROLLOUT-1, 10 Dec 2026), each of its paragraphs its own. The relationship line lives ONCE per page under the header lockup
 * (decisions 38-ب / 65) — the kit's «Fiper Pro Traders · Part of Fiper Global» foot line is therefore the tagline here. No floating WhatsApp button (decision 40-أ).
 */
export default function Footer() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const l = localeLegal(lang);
  const to = (p) => localizedPath(p, lang);
  const standard = standardFooter(l);

  return (
    <footer className="fpt-web fpt-web-foot relative bg-bg">
      <div className="fpt-web-wrap">
        <div className="fpt-web-foot-grid">
          <div className="fpt-web-foot-col1">
            <Link to={to('/')} className="fpt-web-foot-lockup self-start">
              {/* logo v2 (fpt-brand v1.2.1, CR-11): the official ENGLISH white lockup in every language — the kit's 26 px foot lockup */}
              <Logo variant="lockup" size={26} />
            </Link>
            <div>{t('footer.tagline')}</div>
            {/* Owner decision 18 (4 Nov 2026): the support mailbox — the same address as the platform setting `support.email` and the mail foot */}
            <div>
              <span>{t('footer.support')}</span>{' '}
              <a href={SUPPORT_MAILTO} className="text-white fpt-num-text" data-support-email="true">{SUPPORT_EMAIL}</a>
            </div>
            <div className="fpt-web-foot-pair">
              <Link to={to('/about')}>{t('web.footer.about')}</Link>
              <Link to={to('/partners')}>{t('web.footer.partners')}</Link>
            </div>
          </div>

          <FooterCol title={t('web.footer.product')}>
            <Link to={to('/#how-it-works')}>{t('web.footer.how')}</Link>
            <Link to={to('/#sizes')}>{t('web.footer.sizes')}</Link>
            <Link to={to('/challenges#rules')}>{t('web.footer.rules')}</Link>
            <Link to={to('/#certificates')}>{t('web.footer.certificates')}</Link>
          </FooterCol>

          <FooterCol title={t('web.footer.help')}>
            <Link to={to('/#faq')}>{t('web.footer.faq')}</Link>
            <Link to={to('/help')}>{t('web.footer.helpCenter')}</Link>
            <Link to={to('/contact')}>{t('web.footer.contact')}</Link>
          </FooterCol>

          <FooterCol title={t('web.footer.legal')} className="fpt-web-foot-legal-col">
            {/* the kit's order of the four documents: terms · risk · refund · privacy (the labels are the documents' official titles — decision 3) */}
            {['terms', 'risk', 'refund', 'privacy'].map((k) => LEGAL_DOCS.find((d) => d.key === k)).map((d) => (
              <a key={d.key} href={legalUrl(d.key, lang)} target="_blank" rel="noopener noreferrer">{t(`footer.links.${d.key}`)}</a>
            ))}
          </FooterCol>

          <div className="fpt-web-foot-legal">
            <p>{t('footer.copyright')}</p>
            {/* The fixed risk line (fiper-brand v2.3.4 Q4 / R12) — then the simulated-accounts sentence (Risk Disclosure Statement v1.0 § 2.1, verbatim) */}
            <RiskLine lang={lang} className="text-xs" />
            <p lang={l} dir={l === 'ar' ? 'rtl' : 'ltr'} data-simulated-statement="true">{SIMULATED_STATEMENT[l]}</p>
            {/* LEGAL-STANDARD-ROLLOUT-1 (10 Dec 2026) — the footer measure of the unified legal standard, letter for letter from the ONE constant
                (src/data/legal-standard.json = fpt-platform/config/legal-standard.json): the opening paragraph, the paragraph of the site's company
                (the evaluation's — SITE_STANDARD_BLOCKS), then the link to the full text on the About page. It replaces the old entity
                line (decision 3-ب); in the page language where the standard has one (Arabic, English), English for every other locale. */}
            <div className="fpt-web-foot-standard" lang={l} dir={l === 'ar' ? 'rtl' : 'ltr'} data-entity-line="true" data-legal-standard="footer">
              <p data-legal-standard-part="intro">{standard.intro}</p>
              {standard.companies.map((b) => (
                <p key={b.key} data-legal-standard-part={b.key}>
                  {/* the company's name is its own line: the BLOCK is a plain span (it keeps the paragraph's direction and alignment — right in Arabic), the
                      Latin name inside it stays isolated (<bdi>); a block-wide <bdi> took the Latin direction and stuck the name to the left (design chief, m-171425) */}
                  {b.lines.map((line, i) => (i === 0
                    ? <span key={line} className="fpt-web-foot-company"><bdi>{line}</bdi></span>
                    : <bdi key={line}>{' '}{line}</bdi>))}
                </p>
              ))}
              <p lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}><Link to={to('/about#legal')}>{t('web.footer.legalFull')}</Link></p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children, className }) {
  return (
    <div className={className}>
      <h2>{title}</h2>
      <ul>
        {(Array.isArray(children) ? children : [children]).map((c, i) => <li key={i}>{c}</li>)}
      </ul>
    </div>
  );
}
