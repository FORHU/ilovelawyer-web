import { languageCookie } from "@/lib/tenant/gateway-language";
import { returnPath } from "@/lib/tenant/return-to";

/** The gateway's language switch: remembers the choice and goes back to the page it was used on (lib/tenant/return-to.ts). */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const lang = form?.get("lang");
  const headers = new Headers({ Location: returnPath(form?.get("returnTo")), "Cache-Control": "private, no-store" });
  if (lang === "en" || lang === "ko") headers.set("Set-Cookie", languageCookie(lang));
  return new Response(null, { status: 303, headers });
}
