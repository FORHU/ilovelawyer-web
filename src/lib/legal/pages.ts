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
    return { title, updated, description, sections };
  }
  return refundsFor(site, language);
}

export function legalSeo(doc: LegalDoc, site: TenantCode, lang: Lang): LegalSeo {
  const language = langFor(site, lang);
  if (doc === "terms") return termsSeo(site, language);
  const { title, description } = legalPage(doc, site, language);
  return { title: `${title} | ilovelawyer`, description };
}
