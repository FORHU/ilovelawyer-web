import { describe, expect, it } from "vitest";
import { pageSeo } from "../seo";

describe("pageSeo", () => {
  it("indexes the production addresses, with one canonical", () => {
    for (const host of ["ilovelawyer.com", "www.ilovelawyer.com"]) {
      expect(pageSeo(host)).toEqual({
        robots: { index: true, follow: true },
        alternates: { canonical: "https://ilovelawyer.com/" },
        url: "https://ilovelawyer.com/",
        image: "https://ilovelawyer.com/gateway/hero.jpg",
      });
    }
  });

  it("keeps dev and local out of search, with a preview image on the same host", () => {
    expect(pageSeo("app-dev.ilovelawyer.com")).toEqual({
      robots: { index: false, follow: true },
      image: "https://app-dev.ilovelawyer.com/gateway/hero.jpg",
    });
    expect(pageSeo("ilovelawyer.localhost:3005").image).toBe("http://ilovelawyer.localhost:3005/gateway/hero.jpg");
  });
});
