/** Swaps the English words in the design's HTML for their translation. Text between tags and the
 * alt, aria-label, placeholder and title attributes are looked up as written (entities and all);
 * anything without an entry stays as it is, so a missing line shows English rather than nothing. */

const TEXT = />([^<>]+)</g;
const ATTRIBUTE = /(\s(?:alt|aria-label|placeholder|title)=")([^"]*)(")/g;

export function localise(html: string, dictionary: Record<string, string> | null): string {
  if (!dictionary) return html;
  return html
    .replace(TEXT, (whole, text: string) => {
      const found = dictionary[text.trim()];
      return found === undefined ? whole : `>${text.replace(text.trim(), () => found)}<`;
    })
    .replace(ATTRIBUTE, (whole, open: string, value: string, close: string) => {
      const found = dictionary[value];
      return found === undefined ? whole : `${open}${found}${close}`;
    });
}

/** The strings in the HTML that `localise` would look up: its text and those attributes, the ones with a letter in them. */
export function translatableStrings(html: string): string[] {
  const found = new Set<string>();
  for (const m of html.matchAll(TEXT)) found.add(m[1].trim());
  for (const m of html.matchAll(ATTRIBUTE)) found.add(m[2]);
  return [...found].filter((s) => /[A-Za-z]/.test(s.replace(/&#?\w+;/g, "")));
}
