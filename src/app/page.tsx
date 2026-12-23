import type { Metadata } from "next";
import { GatewayLanding } from "@/components/gateway/gateway-landing";
import { GATEWAY_COPY } from "@/lib/marketing/gateway";
import { SOCIAL_LINKS } from "@/lib/marketing/social";
import { ORIGIN, pageSeo, requestHost } from "@/lib/seo";
import { pickGatewayLang } from "@/lib/tenant/gateway-language";
import { isTenantCode } from "@/lib/tenant/client-tenant";
import { isUnsupportedCountry, pickSite } from "@/lib/tenant/geo";
import { PLACE_OUTSIDE } from "@/lib/tenant/place";
import { visitorSignals } from "@/lib/tenant/visitor";

/** Tells search engines who is behind the site and which social profiles are its own. */
const ORGANIZATION = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ilovelawyer",
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/brand/mark-light.png`,
  sameAs: SOCIAL_LINKS.map((l) => l.href),
});

/** The country the page's links lead to, and the language to show. */
async function visitor() {
  const { choice, place, ip, langChoice } = await visitorSignals();
  const country = pickSite({ choice, place, country: ip });
  const lang = pickGatewayLang({ choice: langChoice, site: country });
  // Only a visitor who hasn't picked a country, or been placed already, is asked for their position.
  const askPosition = !choice && !place;
  // Told their country has no site of its own: placed outside the three, or (with no position
  // to go on) an IP country that isn't one of them. Someone who picked a country isn't told.
  const outside = !isTenantCode(choice) && !isTenantCode(place) && (place === PLACE_OUTSIDE || isUnsupportedCountry(ip));
  return { country, lang, askPosition, outside };
}

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await visitor();
  const { title, description } = GATEWAY_COPY[lang].meta;
  const { robots, alternates, url, image } = pageSeo(await requestHost());
  const images = [{ url: image, width: 2000, height: 857, alt: title }];
  return {
    title,
    description,
    robots,
    alternates,
    openGraph: { title, description, type: "website", siteName: "ilovelawyer", locale: lang === "ko" ? "ko_KR" : "en", url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ORGANIZATION }} />
      <GatewayLanding {...await visitor()} />
    </>
  );
}
