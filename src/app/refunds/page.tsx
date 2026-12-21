import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { legalRequest } from "@/lib/legal/country";
import { legalPage, legalSeo } from "@/lib/legal/pages";

type Props = PageProps<"/refunds">;

// Copies of the country sites' own text, so a visitor reading it here stays on ilovelawyer.com.
// Each of those sites already indexes the same text, so these are not indexed (and not in the sitemap).
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { site, lang } = await legalRequest(searchParams);
  const { title, description } = legalSeo("refunds", site, lang);
  return { title, description, robots: { index: false, follow: true } };
}

export default async function Page({ searchParams }: Props) {
  const { site, lang } = await legalRequest(searchParams);
  return <LegalPage doc="refunds" copy={legalPage("refunds", site, lang)} site={site} lang={lang} />;
}
