import type { NextRequest } from "next/server";
import { LANG_COOKIE } from "@/lib/i18n/language";
import { destination, isAudience, type Audience } from "@/lib/tenant/destinations";
import type { TenantCode } from "@/lib/tenant/client-tenant";
import { pickGatewayLang, sharedLanguageCookie } from "@/lib/tenant/gateway-language";
import { pickSite, SITE_CHOICE_COOKIE, visitorCountry } from "@/lib/tenant/geo";
import { PLACE_COOKIE } from "@/lib/tenant/place";

/** The country's site the visitor is sent to. */
function siteFor(request: NextRequest) {
  return pickSite({
    choice: request.cookies.get(SITE_CHOICE_COOKIE)?.value,
    place: request.cookies.get(PLACE_COOKIE)?.value,
    country: visitorCountry(request.headers.get("cf-ipcountry"), {
      dev: process.env.NODE_ENV !== "production",
      query: request.nextUrl.searchParams.get("geo"),
      env: process.env.DEV_GEO_COUNTRY,
    }),
  });
}

const hostOf = (request: NextRequest) => request.headers.get("x-forwarded-host") ?? request.headers.get("host");

function destinationFor(request: NextRequest, audience: Audience, site: TenantCode, to: string | null) {
  return destination(audience, site, { to, host: hostOf(request), production: process.env.NODE_ENV === "production" });
}

/** Temporary and never cached: the answer depends on who is asking. The Korean client site is in
 * Korean unless told otherwise, so it's told which language the visitor was reading here. */
function redirect(request: NextRequest, audience: Audience, site: TenantCode, location: string) {
  const headers = new Headers({ Location: location, "Cache-Control": "private, no-store" });
  if (audience === "people" && site === "KR") {
    const lang = pickGatewayLang({ choice: request.cookies.get(LANG_COOKIE)?.value, site });
    headers.set("Set-Cookie", sharedLanguageCookie(hostOf(request), lang));
  }
  return new Response(null, { status: 307, headers });
}

/** "For people" and "For lawyers": redirects to that audience's page on the visitor's country's
 * site. `?to=` names a page there (lib/tenant/destinations.ts). */
export async function GET(request: NextRequest, { params }: { params: Promise<{ audience: string }> }) {
  const { audience } = await params;
  if (!isAudience(audience)) return new Response(null, { status: 404 });
  const site = siteFor(request);
  return redirect(request, audience, site, destinationFor(request, audience, site, request.nextUrl.searchParams.get("to")));
}

/** A story typed on the gateway: the 307 makes the browser post it on to the country's site. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ audience: string }> }) {
  const { audience } = await params;
  if (audience !== "people") return new Response(null, { status: isAudience(audience) ? 405 : 404 });
  const site = siteFor(request);
  return redirect(request, audience, site, new URL("/handoff/story", destinationFor(request, audience, site, null)).href);
}
