import { LANG_COOKIE, SHARED_LANG_COOKIE } from "@/lib/i18n/language";
import type { Lang } from "@/lib/i18n/translate";
import type { TenantCode } from "./client-tenant";

// The language of the gateway's landing page (ilovelawyer.com). The gateway isn't one country's
// site, so unlike lib/i18n/language.ts it can't just take the site's own.

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

/** Sites under one of these can read a cookie the gateway sets for all of them. */
const SHARED_DOMAINS = ["ilovelawyer.com", "ilovelawyer.localhost"];

const isLang = (value: unknown): value is Lang => value === "en" || value === "ko";

/** The visitor's own choice, else their country's: Korean for Korea, English for the Philippines,
 * the UK and everywhere else. `site` is the one pickSite chose (lib/tenant/geo.ts). */
export function pickGatewayLang({ choice, site }: { choice?: string | null; site: TenantCode }): Lang {
  if (isLang(choice)) return choice;
  return site === "KR" ? "ko" : "en";
}

/** The Set-Cookie value that remembers the gateway's language switch. */
export function languageCookie(lang: Lang): string {
  return `${LANG_COOKIE}=${lang}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax`;
}

/** The Set-Cookie value that drops the switch's choice. */
export function forgetLanguageCookie(): string {
  return `${LANG_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

/** The Set-Cookie value that tells a country's site which language the visitor was reading on the
 * gateway. That site's own switch still wins over it (readLangCookie). */
export function sharedLanguageCookie(host: string | null, lang: Lang): string {
  const name = host?.split(":")[0]?.toLowerCase() ?? "";
  const domain = SHARED_DOMAINS.find((d) => name === d || name.endsWith(`.${d}`));
  return [
    `${SHARED_LANG_COOKIE}=${lang}`,
    "Path=/",
    `Max-Age=${ONE_YEAR_SECONDS}`,
    "SameSite=Lax",
    // Not HttpOnly: the site's own pages read their language from document.cookie.
    ...(domain ? [`Domain=${domain}`] : []),
    ...(domain === "ilovelawyer.com" ? ["Secure"] : []),
  ].join("; ");
}
