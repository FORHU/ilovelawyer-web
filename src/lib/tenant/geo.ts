import { DEFAULT_SITE, isTenantCode, type TenantCode } from "./client-tenant";
import { PLACE_OUTSIDE } from "./place";

// Which country's site a visitor on the gateway (ilovelawyer.com) is sent to. It only picks a
// site, never a tenant or a permission: those still come from the destination host, on the API.

/** The visitor's own pick, from the country picker. It wins over their IP country. */
export const SITE_CHOICE_COOKIE = "site-choice";

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

/** ISO 3166 country → site. The UK's code is GB. */
const COUNTRY_SITES: Record<string, TenantCode> = { PH: "PH", KR: "KR", GB: "UK" };

/**
 * The visitor's country: Cloudflare's CF-IPCountry header. In development, which has no
 * Cloudflare, `?geo=PH` or DEV_GEO_COUNTRY stands in for it; production ignores both.
 */
export function visitorCountry(
  header: string | null,
  { dev, query, env }: { dev: boolean; query?: string | null; env?: string },
): string | null {
  return (dev && (query || env)) || header;
}

/** Whether the IP country is a real one that has no site of its own: not PH, KR or GB, and not
 * Cloudflare's XX (unknown) or T1 (Tor), nor a missing header (a local run), which say nothing. */
export function isUnsupportedCountry(country: string | null | undefined): boolean {
  const code = country?.trim().toUpperCase() ?? "";
  return /^[A-Z]{2}$/.test(code) && code !== "XX" && code !== "T1" && !Object.hasOwn(COUNTRY_SITES, code);
}

/** The visitor's own pick, else the site their browser's position is in (`place`, if they allowed
 * it: lib/tenant/place.ts), else their IP country's site, else the default (also for Cloudflare's
 * XX (unknown) and T1 (Tor)). */
export function pickSite({
  choice,
  place,
  country,
}: {
  choice?: string | null;
  place?: string | null;
  country?: string | null;
}): TenantCode {
  if (isTenantCode(choice)) return choice;
  if (isTenantCode(place)) return place;
  if (place === PLACE_OUTSIDE) return DEFAULT_SITE; // placed outside all three: the IP can't overrule it
  const code = country?.trim().toUpperCase() ?? "";
  return Object.hasOwn(COUNTRY_SITES, code) ? COUNTRY_SITES[code] : DEFAULT_SITE;
}

/**
 * The Set-Cookie value that remembers a pick for a year. Set by the server: Safari drops cookies
 * that page scripts write after 7 days. On ilovelawyer.com it's shared by every site under it.
 */
export function siteChoiceCookie(host: string | null, site: TenantCode): string {
  const name = host?.split(":")[0]?.toLowerCase() ?? "";
  const shared = name === "ilovelawyer.com" || name.endsWith(".ilovelawyer.com");
  return [
    `${SITE_CHOICE_COOKIE}=${site}`,
    "Path=/",
    `Max-Age=${ONE_YEAR_SECONDS}`,
    "SameSite=Lax",
    "HttpOnly",
    ...(shared ? ["Domain=ilovelawyer.com", "Secure"] : []),
  ].join("; ");
}
