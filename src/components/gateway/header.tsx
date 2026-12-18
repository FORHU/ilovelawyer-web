import type { Lang } from "@/lib/i18n/translate";
import { GATEWAY_LINKS, type GatewayCopy } from "@/lib/marketing/gateway";
import { Icon } from "./icons";
import { LanguageSwitch } from "./language-switch";

const signInOf = (nav: GatewayCopy["nav"]) => [
  { label: nav.signInPerson, href: GATEWAY_LINKS.signInPerson },
  { label: nav.signInLawyer, href: GATEWAY_LINKS.signInLawyer },
];

/** "For people" and "For lawyers" glide to the product cards and open that one (design/into-phone.js);
 * without the script they are plain links to the cards' section. */
function ProductLink({ card, children }: { card: 0 | 2; children: string }) {
  return (
    <a href="#products" data-pr={card} data-go="products">
      {children}
    </a>
  );
}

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
          <ProductLink card={0}>{nav.people}</ProductLink>
          <ProductLink card={2}>{nav.lawyers}</ProductLink>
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
              <ProductLink card={0}>{nav.people}</ProductLink>
              <ProductLink card={2}>{nav.lawyers}</ProductLink>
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
