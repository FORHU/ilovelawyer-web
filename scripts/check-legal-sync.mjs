// Checks that the legal wording copied into src/lib/legal still matches ilovelawyer-client's.
// Usage: pnpm check:legal [path to a checkout of ilovelawyer-client]   (default: ../ilovelawyer-client)
//
// A copied file may leave parts out, but everything it keeps must appear in the original word for
// word: each blank-line-separated chunk of it (ignoring import lines and the "Copied from" header)
// has to be found in the client's file. Exits 1 and names the first differing chunk of each file.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const COPIES = {
  "terms.ts": "src/lib/auth/terms.ts",
  "terms-ko.ts": "src/lib/auth/terms-ko.ts",
  "privacy.ts": "src/lib/marketing/privacy.ts",
  "privacy-ph.ts": "src/lib/marketing/privacy-ph.ts",
  "privacy-kr.ts": "src/lib/marketing/privacy-kr.ts",
  "refunds-kr.ts": "src/lib/marketing/refunds-kr.ts",
  "kr-seller.ts": "src/lib/marketing/kr-seller.ts",
  "copy.ts": "src/lib/marketing/copy.ts",
  // Not a whole-file copy: only the notice's shape has to match (see its header).
  "kr-ai.ts": "src/lib/consent/kr-ai.ts",
};

const client = resolve(process.argv[2] ?? "../ilovelawyer-client");
if (!existsSync(client)) {
  console.log(`check:legal skipped: no ilovelawyer-client checkout at ${client}`);
  process.exit(0);
}

const normalise = (text) => text.replace(/\r\n/g, "\n").replace(/^import[^;]*;\n/gm, "").replace(/^\/\/ Copied from .*\n/, "");
const chunksOf = (text) => normalise(text).split(/\n\s*\n/).map((c) => c.trim()).filter(Boolean);
const shapeOf = (text) => normalise(text).match(/export interface KrAiTransferNotice \{[^}]*\}/)?.[0];

let failed = false;
for (const [name, original] of Object.entries(COPIES)) {
  const copy = readFileSync(resolve("src/lib/legal", name), "utf8");
  const source = normalise(readFileSync(resolve(client, original), "utf8"));
  const missing = name === "kr-ai.ts"
    ? (shapeOf(copy) === shapeOf(source) && shapeOf(copy) ? undefined : "export interface KrAiTransferNotice")
    : chunksOf(copy).find((chunk) => !source.includes(chunk));
  if (missing) {
    failed = true;
    console.error(`${name} differs from ${original}, near:\n  ${missing.slice(0, 120).replace(/\n/g, "\n  ")}\n`);
  }
}
if (failed) process.exit(1);
console.log("check:legal ok: the legal wording matches ilovelawyer-client");
