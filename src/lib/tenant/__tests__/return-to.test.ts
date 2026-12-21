import { describe, expect, it } from "vitest";
import { POST as pickCountry } from "@/app/go/country/route";
import { POST as pickLanguage } from "@/app/go/language/route";
import { returnPath } from "../return-to";


const form = (action: string, fields: Record<string, string>) =>
  new Request(`http://ilovelawyer.localhost:3005${action}`, { method: "POST", body: new URLSearchParams(fields) });

describe("returnPath", () => {
  it("allows the landing page and the legal pages", () => {
    for (const path of ["/", "/terms", "/privacy", "/refunds"]) expect(returnPath(path)).toBe(path);
  });

  it("sends anything else to the landing page, so it can't be an open redirect", () => {
    for (const value of ["https://evil.example/terms", "//evil.example", "/terms/../login", "/terms?x=1", "/login", "", null, undefined, 5]) {
      expect(returnPath(value)).toBe("/");
    }
  });
});

describe("the footer's country and language forms", () => {
  it("come back to the legal page they were used on", async () => {
    const country = await pickCountry(form("/go/country", { site: "PH", returnTo: "/privacy" }));
    expect(country.status).toBe(303);
    expect(country.headers.get("location")).toBe("/privacy");
    expect(country.headers.get("set-cookie")).toContain("site-choice=PH");
    const language = await pickLanguage(form("/go/language", { lang: "en", returnTo: "/refunds" }));
    expect(language.headers.get("location")).toBe("/refunds");
  });

  it("still go to the landing page by default and for a returnTo that isn't allowed", async () => {
    expect((await pickCountry(form("/go/country", { site: "KR" }))).headers.get("location")).toBe("/");
    expect((await pickCountry(form("/go/country", { site: "KR", returnTo: "https://evil.example" }))).headers.get("location")).toBe("/");
    expect((await pickLanguage(form("/go/language", { lang: "ko", returnTo: "//evil.example" }))).headers.get("location")).toBe("/");
  });
});
