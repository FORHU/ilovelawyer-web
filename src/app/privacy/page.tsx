import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { legalRequest } from "@/lib/legal/country";
import { legalPage, legalSeo } from "@/lib/legal/pages";
import { fetchKrAiTransferNotice } from "@/lib/legal/kr-ai";
type Props = PageProps<"/privacy">;

// Copies of the country sites' own text, so a visitor reading it here stays on ilovelawyer.com.
// Each of those sites already indexes the same text, so these are not indexed (and not in the sitemap).
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { site, lang } = await legalRequest(searchParams);
  const { title, description } = legalSeo("privacy", site, lang);
  return { title, description, robots: { index: false, follow: true } };
}

export default async function Page({ searchParams }: Props) {
  const { site, lang } = await legalRequest(searchParams);
  // Korea's privacy page carries the AI overseas-transfer notice from the API; if that is down the
  // page still shows its own text.
  const notice = site === "KR" ? await fetchKrAiTransferNotice() : null;
  return <LegalPage doc="privacy" copy={legalPage("privacy", site, lang, notice)} site={site} lang={lang} />;
}
