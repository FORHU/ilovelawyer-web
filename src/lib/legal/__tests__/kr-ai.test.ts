import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchKrAiTransferNotice } from "../kr-ai";

const notice = { version: "v1", en: "EN", ko: "KO" };

afterEach(() => vi.unstubAllGlobals());

describe("fetchKrAiTransferNotice", () => {
  it("returns the API's notice", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json(notice));
    vi.stubGlobal("fetch", fetch);
    expect(await fetchKrAiTransferNotice()).toEqual(notice);
    expect(String(fetch.mock.calls[0][0])).toMatch(/\/api\/client\/kr-ai-transfer-notice$/);
    expect(fetch.mock.calls[0][1]).toMatchObject({ cache: "no-store" });
  });

  it("returns null when the API is down or answers with an error, so the page renders without it", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    expect(await fetchKrAiTransferNotice()).toBeNull();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("nope", { status: 503 })));
    expect(await fetchKrAiTransferNotice()).toBeNull();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>", { status: 200 })));
    expect(await fetchKrAiTransferNotice()).toBeNull();
  });
});
