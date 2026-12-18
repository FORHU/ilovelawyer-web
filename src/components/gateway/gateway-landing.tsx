import type { Lang } from "@/lib/i18n/translate";
import { GATEWAY_COPY } from "@/lib/marketing/gateway";
import { KO_TEXT } from "@/lib/marketing/gateway-ko-text";
import { localise } from "@/lib/marketing/localise";
import type { TenantCode } from "@/lib/tenant/client-tenant";
import { GatewayFooter } from "./footer";
import { GetStarted } from "./get-started";
import { GatewayHeader } from "./header";
import { GATEWAY_MAIN } from "./markup";
import { GatewayMotion } from "./motion";
import { PositionRouting } from "./position-routing";
import "./gateway.css";

/** ilovelawyer.com's landing page, for people and lawyers alike: every way in goes through /go,
 * which picks the visitor's country's site. `country` is the one it would pick now. */
export function GatewayLanding({
  country,
  lang,
  askPosition,
  outside,
}: {
  country: TenantCode;
  lang: Lang;
  askPosition: boolean;
  outside: boolean;
}) {
  const copy = GATEWAY_COPY[lang];
  const main = localise(GATEWAY_MAIN, lang === "ko" ? KO_TEXT : null);
  return (
    <div className="gw" lang={lang}>
      <GatewayHeader copy={copy} lang={lang} />
      {/* The design's own markup; its scripts (./design) take it over once the page has loaded. Keyed by language: they move nodes about, so a new language gets a new element rather than an edit of this one. */}
      <main key={lang} dangerouslySetInnerHTML={{ __html: main }} />
      <GatewayFooter copy={copy} country={country} />
      <GetStarted text={copy.getStarted} />
      <GatewayMotion lang={lang} />
      <PositionRouting country={country} ask={askPosition} outside={outside} notice={copy.notice} />
    </div>
  );
}
