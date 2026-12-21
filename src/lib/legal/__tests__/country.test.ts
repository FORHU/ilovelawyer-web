import { describe, expect, it } from "vitest";
import { legalCountry, legalLang } from "../country";

describe("legalCountry", () => {
  it("lets a valid ?country= win over the cookie, position and IP", () => {
    expect(legalCountry({ query: "ph", choice: "UK", place: "KR", ip: "GB" })).toBe("PH");
    expect(legalCountry({ query: "PH", choice: "UK" })).toBe("PH");
    expect(legalCountry({ query: "kr" })).toBe("KR");
  });

  it("ignores a ?country= that isn't one of the three", () => {
    for (const query of ["xx", "", "uk&x=1", " ph", "United Kingdom", undefined, null]) {
      expect(legalCountry({ query, choice: "KR", ip: "GB" })).toBe("KR");
    }
  });

  it("falls back to the gateway's own pick", () => {
    expect(legalCountry({ ip: "GB" })).toBe("UK");
    expect(legalCountry({ ip: "PH" })).toBe("PH");
    expect(legalCountry({ ip: "US" })).toBe("UK");
    expect(legalCountry({ place: "KR", ip: "GB" })).toBe("KR");
  });
});

describe("legalLang", () => {
  it("is Korean for Korea unless the visitor chose English", () => {
    expect(legalLang({ site: "KR" })).toBe("ko");
    expect(legalLang({ site: "KR", choice: "en" })).toBe("en");
    expect(legalLang({ site: "PH" })).toBe("en");
  });

  it("is still English for a Korean choice on a country with no Korean text", () => {
    expect(legalLang({ site: "UK", choice: "ko" })).toBe("en");
  });
});
