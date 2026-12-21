import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GatewayFooter } from "@/components/gateway/footer";
import { GatewayHeader } from "@/components/gateway/header";
import { GATEWAY_MAIN } from "@/components/gateway/markup";
import { GATEWAY_COPY, GATEWAY_LINKS } from "@/lib/marketing/gateway";
import type { Lang } from "@/lib/i18n/translate";

/** Every `<a ...>label</a>` in the markup, as { attrs, label }. */
function links(html: string) {
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({ attrs: m[1], label: m[2].replace(/<[^>]*>/g, "").trim() }));
}
const hrefOf = (attrs: string) => attrs.match(/href="([^"]*)"/)?.[1];
const named = (html: string, label: string) => links(html).filter((l) => l.label === label);

const header = (lang: Lang) => renderToStaticMarkup(createElement(GatewayHeader, { copy: GATEWAY_COPY[lang], lang }));
const footer = (lang: Lang, returnTo?: string) =>
  renderToStaticMarkup(createElement(GatewayFooter, { copy: GATEWAY_COPY[lang], country: "PH", returnTo }));

describe.each(["en", "ko"] as const)("For people / For lawyers links (%s)", (lang) => {
  const { nav } = GATEWAY_COPY[lang];

  it("go to /go/people and /go/lawyers from the header, in the nav and in the menu", () => {
    const html = header(lang);
    for (const [label, target] of [[nav.people, GATEWAY_LINKS.people], [nav.lawyers, GATEWAY_LINKS.lawyers]] as const) {
      const found = named(html, label);
      expect(found).toHaveLength(2);
      for (const l of found) {
        expect(hrefOf(l.attrs)).toBe(target);
        expect(l.attrs).not.toMatch(/data-pr|data-go/);
      }
    }
  });

  it("go to /go/people and /go/lawyers from the footer, on the landing page and on a legal page", () => {
    for (const returnTo of [undefined, "/terms"]) {
      const html = footer(lang, returnTo);
      expect(html).not.toMatch(/#products|data-pr|data-go/);
      expect(named(html, nav.people).map((l) => hrefOf(l.attrs))).toEqual([GATEWAY_LINKS.people]);
      expect(named(html, nav.lawyers).map((l) => hrefOf(l.attrs))).toEqual([GATEWAY_LINKS.lawyers]);
    }
  });

  it("keeps Get started scrolling to the products", () => {
    const start = named(header(lang), nav.start);
    expect(start).toHaveLength(1);
    expect(hrefOf(start[0].attrs)).toBe("#products");
    expect(start[0].attrs).toContain('data-go="products"');
  });
});

describe("the hero's lawyer link", () => {
  const hero = links(GATEWAY_MAIN).find((l) => l.attrs.includes('class="hlaw"'))!;

  it("goes to /go/lawyers instead of a part of the landing page", () => {
    expect(hrefOf(hero.attrs)).toBe(GATEWAY_LINKS.lawyers);
    expect(hero.attrs).not.toMatch(/data-pr|data-go/);
  });

  it("keeps its words", () => {
    expect(hero.label).toBe("⚖Are you a lawyer? See the Legal Terminal →");
  });

  it("leaves the other Get started links scrolling to the products", () => {
    const goProducts = links(GATEWAY_MAIN).filter((l) => l.attrs.includes('data-go="products"'));
    expect(goProducts.length).toBeGreaterThan(0);
    expect(goProducts.every((l) => hrefOf(l.attrs) === "#products")).toBe(true);
  });
});
