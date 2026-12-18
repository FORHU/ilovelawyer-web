import { describe, expect, it } from "vitest";
import { GATEWAY_MAIN } from "@/components/gateway/markup";
import { KO_TEXT } from "../gateway-ko-text";
import { localise, translatableStrings } from "../localise";

describe("localise", () => {
  it("swaps text between tags and the text attributes, and keeps the markup", () => {
    const html = '<p class="a">  Hello  <b>Hi</b></p><img alt="Hello" src="Hello.jpg">';
    expect(localise(html, { Hello: "안녕", Hi: "하이" })).toBe(
      '<p class="a">  안녕  <b>하이</b></p><img alt="안녕" src="Hello.jpg">',
    );
  });

  it("leaves a string with no entry as it is, and does nothing without a dictionary", () => {
    expect(localise("<p>Hello</p>", { Other: "x" })).toBe("<p>Hello</p>");
    expect(localise("<p>Hello</p>", null)).toBe("<p>Hello</p>");
  });

  it("does not treat $ in a translation as a replacement pattern", () => {
    expect(localise("<p>Cost</p>", { Cost: "$& 100" })).toBe("<p>$& 100</p>");
  });
});

describe("the page's Korean", () => {
  it("has a line for every English string in the markup", () => {
    const missing = translatableStrings(GATEWAY_MAIN).filter((s) => !(s in KO_TEXT));
    expect(missing).toEqual([]);
  });

  it("leaves no English line untranslated in the output", () => {
    const html = localise(GATEWAY_MAIN, KO_TEXT);
    expect(html).toContain("모든 것을 명확하게.");
    expect(html).not.toContain("Everything, made clear.");
  });
});
