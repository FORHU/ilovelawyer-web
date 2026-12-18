import type { Lang } from "@/lib/i18n/translate";
import { GATEWAY_KO } from "./gateway-ko";

// The words around the ilovelawyer.com gateway page (components/gateway): page meta, header, footer,
// the location notice and the story box. The design's own copy is the English text in
// components/gateway/markup.ts, with its Korean in gateway-ko-text.ts (swapped by localise()).
// English here, Korean in gateway-ko.ts: change the two together.

/** Where the page's buttons go. /go picks the visitor's country's site (lib/tenant/destinations.ts). */
export const GATEWAY_LINKS = {
  people: "/go/people",
  lawyers: "/go/lawyers",
  signUp: "/go/people?to=signup",
  signInPerson: "/go/people?to=login",
  signInLawyer: "/go/lawyers?to=login",
  demo: "/go/lawyers?to=demo",
} as const;

const EN = {
  meta: {
    title: "ilovelawyer: everything about your legal matter, made clear",
    description:
      "ilovelawyer organises your legal documents, puts them in order and explains them in plain language with sources, for people with a legal matter and the lawyers who help them.",
  },
  nav: {
    home: "ilovelawyer home",
    brandLine: "LEGAL INTELLIGENCE",
    people: "For people",
    lawyers: "For lawyers",
    signIn: "Sign in",
    signInPerson: "Sign in as a person",
    signInLawyer: "Sign in as a lawyer",
    start: "Get started",
    menu: "Menu",
  },
  footer: {
    tagline: "Everything about your legal matter, made clear.",
    product: "Product",
    company: "Company",
    legal: "Legal",
    demo: "Book a demo",
    contact: "Contact",
    terms: "Terms",
    privacy: "Privacy",
    refunds: "Refunds",
    disclaimer:
      "ilovelawyer is a software platform, not a law firm, and does not provide legal advice. Its AI features organise and explain information from your own documents and are not a substitute for advice from a qualified lawyer. © 2026 ilovelawyer",
    country: "Your country:",
    countries: { UK: "United Kingdom", PH: "Philippines", KR: "Korea" },
  },
  notice: {
    title: "ilovelawyer isn’t available in your location yet",
    body: "We currently serve the Philippines, Korea and the United Kingdom. You’re welcome to look around. We’ll take you to the UK site, or you can choose another country.",
    choose: "Choose a country",
    close: "Close",
  },
  getStarted: {
    title: "What’s happening?",
    body: "Tell us in your own words. You’ll create your account next, on your country’s site, and your story will be waiting there.",
    placeholder: "For example: My manager let me go last week without any notice…",
    label: "Your story",
    disclaimer: "AI guidance, not legal advice.",
    submit: "Continue",
    close: "Close",
  },
};

export type GatewayCopy = typeof EN;

export const GATEWAY_COPY: Record<Lang, GatewayCopy> = { en: EN, ko: GATEWAY_KO };
