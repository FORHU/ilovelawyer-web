import { describe, expect, it } from "vitest";
import { getClientTerms } from "../terms";
import { legalPage, legalSeo, type LegalDoc } from "../pages";
import type { TenantCode } from "@/lib/tenant/client-tenant";
import type { Lang } from "@/lib/i18n/translate";

const DOCS: LegalDoc[] = ["terms", "privacy", "refunds"];
const VARIANTS: [TenantCode, Lang][] = [["UK", "en"], ["PH", "en"], ["KR", "en"], ["KR", "ko"]];

describe("legalPage", () => {
  for (const doc of DOCS) {
    for (const [site, lang] of VARIANTS) {
      it(`has ${doc} for ${site} in ${lang}`, () => {
        const page = legalPage(doc, site, lang);
        expect(page.title).not.toBe("");
        expect(page.updated).not.toBe("");
        expect(page.sections.length).toBeGreaterThan(0);
        for (const section of page.sections) {
          expect(section.title).not.toBe("");
          expect(section.blocks.length).toBeGreaterThan(0);
        }
      });
    }
  }

  it("shows the terms the client site shows", () => {
    expect(legalPage("terms", "KR", "ko").title).toBe(getClientTerms("KR", "ko").title);
    expect(legalPage("terms", "PH", "en").sections.at(-1)?.title).toBe("Governing Law");
    expect(legalPage("terms", "UK", "en").title).toBe("Terms");
  });

  it("gives every site but Korea the UK refunds policy, and Korea its own in the visitor's language", () => {
    expect(legalPage("refunds", "UK", "en").title).toBe("Refunds Policy");
    expect(legalPage("refunds", "PH", "en").title).toBe("Refunds Policy");
    expect(legalPage("refunds", "KR", "ko").title).not.toBe(legalPage("refunds", "KR", "en").title);
  });

  it("never offers Korean for a site that has no Korean text", () => {
    expect(legalPage("privacy", "PH", "ko")).toEqual(legalPage("privacy", "PH", "en"));
    expect(legalPage("terms", "UK", "ko").sections).toEqual(legalPage("terms", "UK", "en").sections);
  });

  it("puts the Korean AI-transfer notice in the Korean privacy page, and renders without it", () => {
    const notice = { version: "v1", en: "EN-NOTICE-TEXT", ko: "KO-NOTICE-TEXT" };
    const text = (p: ReturnType<typeof legalPage>) => JSON.stringify(p.sections);
    expect(text(legalPage("privacy", "KR", "ko", notice))).toContain("KO-NOTICE-TEXT");
    expect(text(legalPage("privacy", "KR", "en", notice))).toContain("EN-NOTICE-TEXT");
    expect(legalPage("privacy", "KR", "en", null).sections.length).toBeGreaterThan(0);
    expect(text(legalPage("privacy", "UK", "en", notice))).not.toContain("EN-NOTICE-TEXT");
  });
});

describe("legalSeo", () => {
  it("titles each terms page for its own site", () => {
    expect(legalSeo("terms", "PH", "en").title).toBe("Terms of Service | ilovelawyer Philippines");
    expect(legalSeo("terms", "UK", "en").title).toBe("Terms of Service | ilovelawyer UK");
    expect(legalSeo("terms", "KR", "ko").title).toBe("이용약관 | ilovelawyer 대한민국");
  });

  it("brands the privacy and refunds titles", () => {
    expect(legalSeo("refunds", "UK", "en").title).toBe("Refunds Policy | ilovelawyer");
    expect(legalSeo("privacy", "PH", "en").title).toMatch(/\| ilovelawyer$/);
  });
});
