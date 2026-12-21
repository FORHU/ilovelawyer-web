// The Korean AI overseas-transfer notice, served by ilovelawyer-api. Same endpoint and shape as
// ilovelawyer-client's src/lib/consent/kr-ai.ts (check with pnpm check:legal).
export interface KrAiTransferNotice {
  version: string;
  en: string;
  ko: string;
}

/** ilovelawyer-api's origin: API_URL, or the local API in development. Unset in production, the notice is left out. */
const API_URL = (process.env.API_URL ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:3001")).replace(/\/$/, "");

/** The current notice, or null when the API isn't configured or can't be reached. It never throws:
 * the privacy page still renders its own text without the notice. */
export async function fetchKrAiTransferNotice(): Promise<KrAiTransferNotice | null> {
  if (!API_URL) return null;
  try {
    const response = await fetch(`${API_URL}/api/client/kr-ai-transfer-notice`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return null;
    return (await response.json()) as KrAiTransferNotice;
  } catch {
    return null;
  }
}
