import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET, POST } from "@/app/go/[audience]/route";

const params = (audience: string) => ({ params: Promise.resolve({ audience }) });
const request = (path: string, init: { method?: string; country?: string } = {}) =>
  new NextRequest(`http://ilovelawyer.localhost:3005${path}`, {
    method: init.method ?? "GET",
    headers: { host: "ilovelawyer.localhost:3005", "cf-ipcountry": init.country ?? "PH" },
  });

describe("/go", () => {
  it("sends each audience to the visitor's country's site", async () => {
    const res = await GET(request("/go/people?to=signup", { country: "KR" }), params("people"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://kr-client.ilovelawyer.localhost:3004/signup");
    expect(res.headers.get("cache-control")).toBe("private, no-store");
  });

  it("follows the browser's position over the IP country, and the visitor's own pick over both", async () => {
    const withCookies = (cookie: string) =>
      new NextRequest("http://ilovelawyer.localhost:3005/go/people", {
        headers: { host: "ilovelawyer.localhost:3005", "cf-ipcountry": "GB", cookie },
      });
    const placed = await GET(withCookies("place-site=PH"), params("people"));
    expect(placed.headers.get("location")).toBe("http://ph-client.ilovelawyer.localhost:3004/");
    const chosen = await GET(withCookies("place-site=PH; site-choice=KR"), params("people"));
    expect(chosen.headers.get("location")).toBe("http://kr-client.ilovelawyer.localhost:3004/");
    const none = await GET(withCookies("place-site=none"), params("people"));
    expect(none.headers.get("location")).toBe("http://uk-client.ilovelawyer.localhost:3004/");
  });

  it("passes a story on to the country's site without putting it in the URL", async () => {
    const res = await POST(request("/go/people", { method: "POST" }), params("people"));
    expect(res.status).toBe(307); // the browser posts the body again
    expect(res.headers.get("location")).toBe("http://ph-client.ilovelawyer.localhost:3004/handoff/story");
  });

  it("sends the pages this site doesn't have to the country's site", async () => {
    for (const [to, path] of [["signup", "/signup"], ["login", "/login"], ["support", "/cases?support=open"]]) {
      const res = await GET(request(`/go/people?to=${to}`, { country: "GB" }), params("people"));
      expect(res.headers.get("location")).toBe(`http://uk-client.ilovelawyer.localhost:3004${path}`);
    }
  });

  it("no longer sends the legal pages away: this site has them", async () => {
    for (const to of ["terms", "privacy", "refunds"]) {
      const res = await GET(request(`/go/people?to=${to}`, { country: "GB" }), params("people"));
      expect(res.headers.get("location")).toBe("http://uk-client.ilovelawyer.localhost:3004/");
    }
  });

  it("takes no story for lawyers", async () => {
    expect((await POST(request("/go/lawyers", { method: "POST" }), params("lawyers"))).status).toBe(405);
    expect((await POST(request("/go/admins", { method: "POST" }), params("admins"))).status).toBe(404);
  });
});
