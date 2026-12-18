import { languageCookie } from "@/lib/tenant/gateway-language";

/** The gateway's language switch: remembers the choice and goes back to the landing page. */
export async function POST(request: Request) {
  const lang = (await request.formData().catch(() => null))?.get("lang");
  const headers = new Headers({ Location: "/", "Cache-Control": "private, no-store" });
  if (lang === "en" || lang === "ko") headers.set("Set-Cookie", languageCookie(lang));
  return new Response(null, { status: 303, headers });
}
