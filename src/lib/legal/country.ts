import { isTenantCode, type TenantCode } from "@/lib/tenant/client-tenant";
import { pickGatewayLang } from "@/lib/tenant/gateway-language";
import { pickSite } from "@/lib/tenant/geo";
import { visitorSignals } from "@/lib/tenant/visitor";
import type { Lang } from "@/lib/i18n/translate";

/** The country a legal page is for. `?country=uk|ph|kr` wins, so a link can name one; anything
 * else there is ignored and the visitor gets the country the gateway picked for them. */
export function legalCountry({ query, choice, place, ip }: {
  query?: string | null;
  choice?: string | null;
  place?: string | null;
  ip?: string | null;
}): TenantCode {
  const named = query?.toUpperCase();
  if (isTenantCode(named)) return named;
  return pickSite({ choice, place, country: ip });
}

/** Only Korea has Korean text, so the visitor's language choice counts only there. */
export function legalLang({ site, choice }: { site: TenantCode; choice?: string | null }): Lang {
  return site === "KR" ? pickGatewayLang({ choice, site }) : "en";
}

/** The country and language of the legal page being requested. */
export async function legalRequest(searchParams: Promise<{ country?: string | string[] }>): Promise<{ site: TenantCode; lang: Lang }> {
  const [{ country }, { choice, place, ip, langChoice }] = [await searchParams, await visitorSignals()];
  const site = legalCountry({ query: typeof country === "string" ? country : null, choice, place, ip });
  return { site, lang: legalLang({ site, choice: langChoice }) };
}
