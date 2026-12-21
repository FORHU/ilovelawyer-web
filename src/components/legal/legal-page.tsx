import Link from "next/link";
import { Fragment } from "react";
import { GatewayFooter } from "@/components/gateway/footer";
import { LanguageSwitch } from "@/components/gateway/language-switch";
import { copyParts, legalSectionId, type LegalSection } from "@/lib/legal/copy";
import type { LegalDoc, LegalPageCopy } from "@/lib/legal/pages";
import type { Lang } from "@/lib/i18n/translate";
import { GATEWAY_COPY, GATEWAY_LINKS } from "@/lib/marketing/gateway";
import { TENANT_CODES, type TenantCode } from "@/lib/tenant/client-tenant";
import "@/components/gateway/gateway.css";
import "./legal.css";

const LABELS: Record<Lang, { contents: string; country: string; updated: string }> = {
  en: { contents: "Contents", country: "Showing the version for", updated: "Last updated" },
  ko: { contents: "목차", country: "적용 국가", updated: "최종 수정" },
};

const DOCS: LegalDoc[] = ["terms", "privacy", "refunds"];

/** Wording with its [placeholders] marked and the policies it names linked (to this site's own). */
function Text({ text }: { text: string }) {
  return (
    <>
      {copyParts(text).map((part, i) =>
        part.kind === "link" ? (
          <a key={i} href={part.href}>{part.text}</a>
        ) : part.kind === "placeholder" ? (
          <span key={i} className="lph">{part.text}</span>
        ) : (
          <Fragment key={i}>{part.text}</Fragment>
        ),
      )}
    </>
  );
}

function Section({ section, index }: { section: LegalSection; index: number }) {
  return (
    <section id={legalSectionId(section.title, index)}>
      <h2>{section.title}</h2>
      {section.blocks.map((block, i) =>
        typeof block === "string" ? (
          <p key={i}><Text text={block} /></p>
        ) : (
          <ul key={i}>{block.map((item, j) => <li key={j}><Text text={item} /></li>)}</ul>
        ),
      )}
      {section.table && (
        <table>
          <thead>
            <tr>{section.table.headings.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
          </thead>
          <tbody>
            {section.table.rows.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}
          </tbody>
        </table>
      )}
    </section>
  );
}

/** A Terms, Privacy or Refunds page on ilovelawyer.com: the text of `site`'s own version, with the
 * landing page's footer. Nothing here leaves the site except through the footer's /go links. */
export function LegalPage({ doc, copy, site, lang }: { doc: LegalDoc; copy: LegalPageCopy; site: TenantCode; lang: Lang }) {
  const gateway = GATEWAY_COPY[lang];
  const labels = LABELS[lang];
  const returnTo = `/${doc}`;
  const code = site.toLowerCase();
  return (
    <div className="gw gw-legal" lang={lang}>
      <header className="lhead">
        <div className="wrap">
          <Link href="/" className="logo" aria-label={gateway.nav.home}>
            <span className="box">iL</span>
            <span className="word">ilovelawyer</span>
          </Link>
          <div className="lhead-end">
            {site === "KR" && <LanguageSwitch lang={lang} returnTo={returnTo} />}
            <a className="btn btn-ghost" href={GATEWAY_LINKS.signInPerson}>{gateway.nav.signIn}</a>
          </div>
        </div>
      </header>

      <main className="lmain">
        <div className="wrap">
          <nav className="ldocs" aria-label="Legal">
            {DOCS.map((d) => (
              <a key={d} href={`/${d}?country=${code}`} aria-current={d === doc ? "page" : undefined}>
                {gateway.footer[d]}
              </a>
            ))}
          </nav>
          <h1>{copy.title}</h1>
          <p className="lupdated"><Text text={copy.updated} /></p>
          <p className="lcountry">
            <span>{labels.country}</span>
            {TENANT_CODES.map((c) => (
              <a key={c} href={`?country=${c.toLowerCase()}`} aria-current={c === site ? "true" : undefined}>
                {gateway.footer.countries[c]}
              </a>
            ))}
          </p>
          <div className="lbody">
            <nav className="lcontents" aria-label={labels.contents}>
              <h2>{labels.contents}</h2>
              <ol>
                {copy.sections.map((s, i) => (
                  <li key={s.title}><a href={`#${legalSectionId(s.title, i)}`}>{s.title}</a></li>
                ))}
              </ol>
            </nav>
            <article>
              {copy.sections.map((s, i) => <Section key={s.title} section={s} index={i} />)}
            </article>
          </div>
        </div>
      </main>

      <GatewayFooter copy={gateway} country={site} returnTo={returnTo} />
    </div>
  );
}
