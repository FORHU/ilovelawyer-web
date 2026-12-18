import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET, POST } from "@/app/go/[audience]/route";
import { POST as pickCountry } from "@/app/go/country/route";
import { POST as switchLanguage } from "@/app/go/language/route";
import { pickGatewayLang } from "../gateway-language";

describe("pickGatewayLang", () => {
  it("follows the visitor's country: Korean for Korea, English for the Philippines and the UK", () => {
    expect(pickGatewayLang({ site: "KR" })).toBe("ko");
    expect(pickGatewayLang({ site: "PH" })).toBe("en");
    expect(pickGatewayLang({ site: "UK" })).toBe("en");
  });

  it("puts the visitor's own choice first", () => {
    expect(pickGatewayLang({ choice: "en", site: "KR" })).toBe("en");
    expect(pickGatewayLang({ choice: "ko", site: "UK" })).toBe("ko");
  });

  it("ignores a choice it can't show", () => {
    expect(pickGatewayLang({ choice: "fr", site: "KR" })).toBe("ko");
  });
});

describe("carrying the language to the Korean site", () => {
  const params = { params: Promise.resolve({ audience: "people" }) };
  const go = (host: string, headers: Record<string, string>, method = "GET") =>
    (method === "GET" ? GET : POST)(new NextRequest(`http://${host}/go/people`, { method, headers: { host, ...headers } }), params);

  it("sends what the visitor was reading, in a cookie both hosts share", async () => {
    const res = await go("ilovelawyer.com", { "cf-ipcountry": "KR", cookie: "lang=en" });
    expect(res.headers.get("set-cookie")).toContain("gw-lang=en");
    expect(res.headers.get("set-cookie")).toContain("Domain=ilovelawyer.com");
  });

  it("goes by the country, not the browser's language", async () => {
    const res = await go("ilovelawyer.com", { "cf-ipcountry": "KR", "accept-language": "en-US" });
    expect(res.headers.get("set-cookie")).toContain("gw-lang=ko");
  });

  it("sends it with a typed story too", async () => {
    const res = await go("ilovelawyer.localhost:3004", { "cf-ipcountry": "KR", cookie: "lang=ko" }, "POST");
    expect(res.headers.get("set-cookie")).toContain("gw-lang=ko");
    expect(res.headers.get("set-cookie")).toContain("Domain=ilovelawyer.localhost");
  });

  it("sets nothing for an English-only country", async () => {
    expect((await go("ilovelawyer.com", { "cf-ipcountry": "PH" })).headers.get("set-cookie")).toBeNull();
  });
});

describe("the gateway's language switch", () => {
  const post = (lang: string) =>
    switchLanguage(new Request("http://ilovelawyer.localhost:3004/go/language", { method: "POST", body: new URLSearchParams({ lang }) }));

  it("remembers the choice and goes back to the page", async () => {
    const res = await post("ko");
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("/");
    expect(res.headers.get("set-cookie")).toContain("lang=ko");
  });

  it("ignores a language it doesn't have", async () => {
    expect((await post("xx")).headers.get("set-cookie")).toBeNull();
  });
});

describe("the gateway's country picker", () => {
  it("drops an earlier language choice, so the page follows the country picked", async () => {
    const res = await pickCountry(
      new Request("http://ilovelawyer.localhost:3004/go/country", { method: "POST", body: new URLSearchParams({ site: "KR" }) }),
    );
    const cookies = res.headers.getSetCookie();
    expect(cookies.some((c) => c.startsWith("site-choice=KR"))).toBe(true);
    expect(cookies.some((c) => c.startsWith("lang=;") && c.includes("Max-Age=0"))).toBe(true);
  });
});
