import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
import { LegalPage } from "@/components/legal/legal-page";
import { legalPage } from "@/lib/legal/pages";
import type { LegalDoc } from "@/lib/legal/pages";
import type { TenantCode } from "@/lib/tenant/client-tenant";
import type { Lang } from "@/lib/i18n/translate";

const render = (doc: LegalDoc, site: TenantCode, lang: Lang) =>
  renderToStaticMarkup(createElement(LegalPage, { doc, site, lang, copy: legalPage(doc, site, lang) }));

describe("next.config redirects", () => {
  it("only sends sign-in and sign-up to the client sites, never the legal pages", async () => {
    const redirects = await nextConfig.redirects!();
    const pages = redirects.flatMap((r) => r.source.match(/^\/:page\((.+)\)$/)?.[1]?.split("|") ?? []);
    expect(pages.sort()).toEqual(["login", "signup"]);
    for (const r of redirects) expect(r.source).not.toMatch(/terms|privacy|refunds/);
  });
});

describe("LegalPage", () => {
  it("shows the page's text and stays on ilovelawyer.com", () => {
    const html = render("terms", "UK", "en");
    for (const section of legalPage("terms", "UK", "en").sections) expect(html).toContain(section.title.replace(/&/g, "&amp;"));
    expect(html).not.toMatch(/-client[.-]/);
    expect(html).not.toMatch(/https?:\/\/[a-z0-9-]+\.ilovelawyer\.com/);
  });

  it("links the other legal pages and the other countries' versions", () => {
    const html = render("privacy", "PH", "en");
    for (const href of ["/terms", "/privacy", "/refunds", "?country=uk", "?country=ph", "?country=kr"]) expect(html).toContain(`href="${href}`);
    expect(html).toMatch(/aria-current="true"[^>]*>[^<]*Philippines/);
  });

  it("is in Korean for Korea in Korean, and carries the page it returns to", () => {
    const html = render("refunds", "KR", "ko");
    expect(html).toContain('lang="ko"');
    expect(html).toContain('name="returnTo" value="/refunds"');
  });
});
