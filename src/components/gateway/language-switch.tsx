import { LANG_LABELS, type Lang } from "@/lib/i18n/translate";

/** A button for the other language, in that language. A plain form (/go/language), so it works
 * before any script has run and the whole page comes back translated. */
export function LanguageSwitch({ lang, returnTo }: { lang: Lang; returnTo?: string }) {
  const other: Lang = lang === "ko" ? "en" : "ko";
  return (
    <form className="langsw" method="post" action="/go/language">
      {returnTo && <input type="hidden" name="returnTo" value={returnTo} />}
      <button type="submit" name="lang" value={other} lang={other}>
        {LANG_LABELS[other]}
      </button>
    </form>
  );
}
