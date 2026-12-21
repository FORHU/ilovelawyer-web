import { cookies, headers } from "next/headers";
import { LANG_COOKIE } from "@/lib/i18n/language";
import { SITE_CHOICE_COOKIE, visitorCountry } from "./geo";
import { PLACE_COOKIE } from "./place";

/** What the gateway knows about the visitor: their country pick, browser position, IP country and
 * language choice. Shared by the landing page and the legal pages so they can't disagree. Reads
 * the request, so callers sit inside the root layout's <Suspense>. */
export async function visitorSignals() {
  const [jar, requestHeaders] = [await cookies(), await headers()];
  return {
    choice: jar.get(SITE_CHOICE_COOKIE)?.value,
    place: jar.get(PLACE_COOKIE)?.value,
    langChoice: jar.get(LANG_COOKIE)?.value,
    ip: visitorCountry(requestHeaders.get("cf-ipcountry"), {
      dev: process.env.NODE_ENV !== "production",
      env: process.env.DEV_GEO_COUNTRY,
    }),
  };
}
