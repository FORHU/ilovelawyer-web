import { isTenantCode } from "@/lib/tenant/client-tenant";
import { forgetLanguageCookie } from "@/lib/tenant/gateway-language";
import { siteChoiceCookie } from "@/lib/tenant/geo";
import { returnPath } from "@/lib/tenant/return-to";

/** The country picker's form: remembers the pick and goes back to the gateway's landing page, which
 * is then in that country's language. */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const site = form?.get("site");
  const headers = new Headers({ Location: returnPath(form?.get("returnTo")), "Cache-Control": "private, no-store" });
  if (isTenantCode(site)) {
    headers.append("Set-Cookie", siteChoiceCookie(request.headers.get("x-forwarded-host") ?? request.headers.get("host"), site));
    headers.append("Set-Cookie", forgetLanguageCookie());
  }
  return new Response(null, { status: 303, headers });
}
