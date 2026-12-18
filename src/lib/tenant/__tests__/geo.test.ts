import { describe, it, expect } from "vitest";
import { destination, type Audience } from "../destinations";
import { pickSite, siteChoiceCookie, visitorCountry } from "../geo";

/** Where a visitor to the production gateway lands. */
function go(audience: Audience, country: string | null, { to = null as string | null, choice = null as string | null } = {}) {
  return destination(audience, pickSite({ choice, country }), { to, host: "ilovelawyer.com", production: true });
}

describe("country routing", () => {
  it("sends PH, KR and GB visitors to their country's client and lawyer sites", () => {
    expect(go("people", "PH")).toBe("https://ph-client.ilovelawyer.com/");
    expect(go("lawyers", "PH")).toBe("https://ph.ilovelawyer.com/");
    expect(go("people", "KR")).toBe("https://kr-client.ilovelawyer.com/");
    expect(go("lawyers", "KR")).toBe("https://kr.ilovelawyer.com/");
    expect(go("people", "GB")).toBe("https://uk-client.ilovelawyer.com/");
    expect(go("lawyers", "GB")).toBe("https://uk.ilovelawyer.com/");
  });

  it("falls back to the UK for another, unknown or missing country", () => {
    for (const country of ["US", "XX", "T1", "", null, "toString"]) {
      expect(go("people", country)).toBe("https://uk-client.ilovelawyer.com/");
    }
  });

  it("follows the visitor's own pick over their IP country, and ignores a made-up one", () => {
    expect(go("people", "PH", { choice: "UK" })).toBe("https://uk-client.ilovelawyer.com/");
    expect(go("people", "PH", { choice: "US" })).toBe("https://ph-client.ilovelawyer.com/");
  });
});

describe("deep links", () => {
  it("opens the named page on the country's site", () => {
    expect(go("people", "PH", { to: "signup" })).toBe("https://ph-client.ilovelawyer.com/signup");
    expect(go("people", "PH", { to: "login" })).toBe("https://ph-client.ilovelawyer.com/login");
    expect(go("lawyers", "PH", { to: "signup" })).toBe("https://ph.ilovelawyer.com/login?tab=signup");
    expect(go("lawyers", "KR", { to: "demo" })).toBe("https://kr.ilovelawyer.com/contact?topic=demo");
  });

  it("sends a UK lawyer sign-up to the contact page, as UK sign-up needs an invitation", () => {
    expect(go("lawyers", "GB", { to: "signup" })).toBe("https://uk.ilovelawyer.com/contact?topic=pilot");
  });

  it("takes anything else to the home page, so /go can't redirect off our sites", () => {
    for (const to of ["https://example.com", "//example.com", "toString", "__proto__", "demo"]) {
      expect(go("people", "PH", { to })).toBe("https://ph-client.ilovelawyer.com/");
    }
  });
});

describe("environments", () => {
  const at = (audience: Audience, host: string | null, production = true) =>
    destination(audience, "PH", { to: null, host, production });

  it("keeps the hosted dev gateway on the dev sites", () => {
    expect(at("people", "app-dev.ilovelawyer.com")).toBe("https://ph-client-dev.ilovelawyer.com/");
    expect(at("lawyers", "app-dev.ilovelawyer.com")).toBe("https://ph-dev.ilovelawyer.com/");
  });

  it("sends a local run to the local sites, on the client app's port and the same scheme", () => {
    expect(at("people", "ilovelawyer.localhost:3005", false)).toBe("http://ph-client.ilovelawyer.localhost:3004/");
    expect(at("people", "client-local.ilovelawyer.com:3005", false)).toBe("https://ph-client-local.ilovelawyer.com:3004/");
    expect(at("lawyers", "ilovelawyer.localhost:3005", false)).toBe("http://ph.ilovelawyer.local:3002/");
  });

  it("treats an unfamiliar host as production in a production build", () => {
    expect(at("people", "internal-alb.example.net")).toBe("https://ph-client.ilovelawyer.com/");
    expect(at("lawyers", null)).toBe("https://ph.ilovelawyer.com/");
  });
});

describe("visitorCountry", () => {
  it("lets ?geo and DEV_GEO_COUNTRY stand in for Cloudflare in development only", () => {
    expect(visitorCountry(null, { dev: true, query: "PH", env: "KR" })).toBe("PH");
    expect(visitorCountry(null, { dev: true, env: "KR" })).toBe("KR");
    expect(visitorCountry("GB", { dev: true })).toBe("GB");
    expect(visitorCountry("GB", { dev: false, query: "PH", env: "KR" })).toBe("GB");
  });
});

describe("siteChoiceCookie", () => {
  it("remembers a pick for a year, across ilovelawyer.com's sites", () => {
    expect(siteChoiceCookie("ilovelawyer.com", "PH")).toBe(
      "site-choice=PH; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly; Domain=ilovelawyer.com; Secure",
    );
    expect(siteChoiceCookie("ilovelawyer.localhost:3005", "KR")).not.toContain("Domain");
  });
});
