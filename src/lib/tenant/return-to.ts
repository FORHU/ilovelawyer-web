/** The pages the footer's country and language forms may return to (/go/country, /go/language):
 * the landing page and the legal pages. A fixed list, so a form field can't make either route an
 * open redirect. */
const RETURN_PATHS: readonly string[] = ["/", "/terms", "/privacy", "/refunds"];

export function returnPath(value: unknown): string {
  return typeof value === "string" && RETURN_PATHS.includes(value) ? value : "/";
}
