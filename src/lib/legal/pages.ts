import type { TenantCode } from "@/lib/tenant/client-tenant";
import type { Lang } from "@/lib/i18n/translate";
import { getClientTerms } from "./terms";
import { REFUNDS_SECTIONS, termsToLegalSections, type LegalSection } from "./copy";
import { REFUNDS_KR, REFUNDS_SECTIONS_KO, REFUNDS_SECTIONS_KR_EN } from "./refunds-kr";
import { privacyFor } from "./privacy";
import type { KrAiTransferNotice } from "./kr-ai";

// What /terms, /privacy and /refunds show on ilovelawyer.com for each country. The wording is
// ilovelawyer-client's own (pnpm check:legal compares it); only the lookup below is this site's.
// This follows ilovelawyer-client's src/lib/marketing/legal-pages.ts and its three legal routes.

export type LegalDoc = "terms" | "privacy" | "refunds";

export interface LegalPageCopy {
  title: string;
  updated: string;
  description: string;
  sections: LegalSection[];
}

/** The search title (brand included) and description of a legal page. */
export interface LegalSeo {
  title: string;
  description: string;
}

/** Only Korea has Korean text; every other country's pages are in English whatever was asked. */
const langFor = (site: TenantCode, lang: Lang): Lang => (site === "KR" ? lang : "en");

export function termsSeo(site: TenantCode, lang: Lang): LegalSeo {
  if (site === "KR") {
    return lang === "ko"
      ? {
          title: "이용약관 | ilovelawyer 대한민국",
          description: "ilovelawyer 대한민국 서비스를 이용할 때 적용되는 약관입니다. 계정, 사건, 변호사 요청과 준거법을 확인하세요.",
        }
      : {
          title: "Terms of Service | ilovelawyer Korea",
          description: "The terms you agree to when you use ilovelawyer Korea: your account, your cases, requesting a lawyer and Korean governing law.",
        };
  }
  if (site === "PH") {
    return {
      title: "Terms of Service | ilovelawyer Philippines",
      description: "The terms you agree to when you use ilovelawyer in the Philippines: your account, your cases and documents, and Philippine governing law.",
    };
  }
  return {
    title: "Terms of Service | ilovelawyer UK",
    description: "The terms you agree to when you use ilovelawyer in the UK: your account, the AI chat and asking a solicitor.",
  };
}

const UK_REFUNDS: LegalPageCopy = {
  title: "Refunds Policy",
  updated: "Last updated: 21 December 2026",
  description: "When and how ilovelawyer refunds chat credits bought in the past.",
  sections: REFUNDS_SECTIONS,
};

function refundsFor(site: TenantCode, lang: Lang): LegalPageCopy {
  if (site !== "KR") return UK_REFUNDS;
  return lang === "en" ? { ...REFUNDS_KR.en, sections: REFUNDS_SECTIONS_KR_EN } : { ...REFUNDS_KR.ko, sections: REFUNDS_SECTIONS_KO };
}

/** Added to every privacy page on this site, which loads Umami's visit counter. Not part of the
 * country sites' own text (pnpm check:legal does not cover this file), so it is worded for this site only. */
const ANALYTICS_SECTION: Record<"en" | "ko", LegalSection> = {
  en: {
    title: "Visit statistics on ilovelawyer.com",
    blocks: [
      "This website, ilovelawyer.com, uses Umami (Umami Cloud, which stores its analytics data in the European Union) to count visits: which pages are viewed, which site a visit came from, your approximate location (country, region and city), device and browser type, and which links are clicked. Your IP address is used briefly to work out that location and, together with your browser details, to make a scrambled visitor ID that lets us count unique visitors. The IP address itself is not kept in the statistics. Umami sets no cookies and does not follow you across other websites. It is used only to see how the page is used and to improve it.",
      "This applies to ilovelawyer.com only. The country sites you reach from here are covered by their own notice above.",
    ],
  },
  ko: {
    title: "ilovelawyer.com 방문 통계",
    blocks: [
      "이 웹사이트(ilovelawyer.com)는 방문 수를 집계하기 위해 Umami(Umami Cloud, 분석 데이터는 유럽연합에 저장됩니다)를 사용합니다. 어떤 페이지를 보았는지, 어떤 사이트에서 방문했는지, 대략적인 위치(국가, 지역, 도시), 기기와 브라우저 종류, 어떤 링크를 클릭했는지를 집계합니다. IP 주소는 위치를 파악하고, 브라우저 정보와 함께 방문자 수를 세기 위한 암호화된 방문자 ID를 만드는 데 잠시 사용됩니다. IP 주소 자체는 통계에 보관되지 않습니다. Umami는 쿠키를 설정하지 않으며 다른 웹사이트에서 방문자를 추적하지 않습니다. 페이지 이용 현황을 파악하고 개선하는 목적으로만 사용합니다.",
      "이 내용은 ilovelawyer.com에만 적용됩니다. 여기에서 이동하는 각 국가 사이트에는 위의 해당 고지가 적용됩니다.",
    ],
  },
};

/** The page's text for `site` in `lang`. `krAiNotice` is the Korean AI-transfer notice, when the
 * API gave one. */
export function legalPage(doc: LegalDoc, site: TenantCode, lang: Lang, krAiNotice?: KrAiTransferNotice | null): LegalPageCopy {
  const language = langFor(site, lang);
  if (doc === "terms") {
    const terms = getClientTerms(site, language);
    return {
      title: language === "ko" ? terms.title : "Terms",
      updated: terms.effectiveDate,
      description: termsSeo(site, language).description,
      sections: termsToLegalSections(terms.sections),
    };
  }
  if (doc === "privacy") {
    const { title, updated, description, sections } = privacyFor(site, language, krAiNotice);
    return { title, updated, description, sections: [...sections, ANALYTICS_SECTION[language === "ko" ? "ko" : "en"]] };
  }
  return refundsFor(site, language);
}

export function legalSeo(doc: LegalDoc, site: TenantCode, lang: Lang): LegalSeo {
  const language = langFor(site, lang);
  if (doc === "terms") return termsSeo(site, language);
  const { title, description } = legalPage(doc, site, language);
  return { title: `${title} | ilovelawyer`, description };
}
