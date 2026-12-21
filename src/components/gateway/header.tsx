import type { Lang } from "@/lib/i18n/translate";
import { GATEWAY_LINKS, type GatewayCopy } from "@/lib/marketing/gateway";
import { Icon } from "./icons";
import { LanguageSwitch } from "./language-switch";

const signInOf = (nav: GatewayCopy["nav"]) => [
  { label: nav.signInPerson, href: GATEWAY_LINKS.signInPerson },
  { label: nav.signInLawyer, href: GATEWAY_LINKS.signInLawyer },
];

/** See-through over the hero; the page's script turns it solid once scrolled past. */
export function GatewayHeader({ copy, lang }: { copy: GatewayCopy; lang: Lang }) {
  const { nav } = copy;
  const signIn = signInOf(nav);
  return (
    <header className="nav" id="nav">
      <div className="wrap">
        <a href="#top" className="logo" aria-label={nav.home}>
          <span className="box">iL</span>
          <span>
            <span className="word">ilovelawyer</span>
            <span className="tag" style={{ display: "block" }}>{nav.brandLine}</span>
          </span>
        </a>
        <nav>
          <a href={GATEWAY_LINKS.people}>{nav.people}</a>
          <a href={GATEWAY_LINKS.lawyers}>{nav.lawyers}</a>
        </nav>
        <div className="cta">
          <LanguageSwitch lang={lang} />
          <details className="menu signin">
            <summary className="btn btn-ghost">{nav.signIn}</summary>
            <div className="menu-panel">
              {signIn.map((l) => (
                <a key={l.href} href={l.href}>{l.label}</a>
              ))}
            </div>
          </details>
          <a className="btn btn-gold" href="#products" data-go="products">{nav.start}</a>
          <details className="menu">
            <summary className="burger" aria-label={nav.menu}>
              <Icon name="menu" />
            </summary>
            <div className="menu-panel">
              <a href={GATEWAY_LINKS.people}>{nav.people}</a>
              <a href={GATEWAY_LINKS.lawyers}>{nav.lawyers}</a>
              {signIn.map((l) => (
                <a key={l.href} href={l.href}>{l.label}</a>
              ))}
              <LanguageSwitch lang={lang} />
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
