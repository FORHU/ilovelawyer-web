// Copied from ilovelawyer-client@d3610ec src/lib/marketing/copy.ts (check with pnpm check:legal)
// The landing page's legal and trust wording, in English for the UK site (the Korean site's is in
// lib/marketing/content/kr.ts). DRAFT: a UK solicitor must review all of it before
// launch (FORHU/ilovelawyer-app#798, #846). [Square brackets] are facts or decisions still to come;
// they show as dashed chips and must all be gone before the page goes public.
//
// Pricing follows the app and API, not the design's draft. Creating a case and the AI chat are free
// (lib/auth/terms.ts). Hiring a lawyer means paying their fee plus a platform fee through
// ilovelawyer, and what lawyers see follows the consent text (client-request.constants.ts in
// ilovelawyer-api). The draft described a fee to open a case and a referral fee paid by the solicitor.

export type CopyPart = { kind: "text" | "placeholder"; text: string } | { kind: "link"; text: string; href: string };

const LINKS: Record<string, string> = { "Privacy Policy": "/privacy", "Refunds Policy": "/refunds", "개인정보처리방침": "/privacy", "환불 정책": "/refunds" };

/** Splits wording into plain text, [placeholders] and links to the policies it names. */
export function copyParts(text: string): CopyPart[] {
  return text
    .split(/(\[[^\]]*\]|Privacy Policy|Refunds Policy|개인정보처리방침|환불 정책)/)
    .filter(Boolean)
    .map((t) => {
      if (t[0] === "[") return { kind: "placeholder", text: t };
      const href = LINKS[t];
      return href ? { kind: "link", text: t, href } : { kind: "text", text: t };
    });
}

/** Confirmed public corporate details shared across sites. */
export const COMPANY = {
  name: "FORHU Inc.",
  fileNo: "10371682",
  representative: "Jungkwan Shin",
  address: "30 Wall Street, 8th Floor, New York, NY 10005, USA",
} as const;

/** The customer contact for every site. */
export const SUPPORT_EMAIL = "ilovelawyer@forhu.ai";

/** Who runs the site, in English: the UK Privacy Policy's "Who we are". (No site's footer shows it.) */
export const OPERATOR_NOTE = `ilovelawyer is operated by ${COMPANY.name}, a Delaware corporation (File No. ${COMPANY.fileNo}). Representative: ${COMPANY.representative}. ${COMPANY.address}. Contact: ${SUPPORT_EMAIL}.`;

/** A block is a paragraph, or a list of items. */
export interface LegalSection {
  title: string;
  blocks: (string | string[])[];
  table?: { headings: [string, string]; rows: [string, string][] };
}

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    title: "Who we are",
    blocks: [OPERATOR_NOTE, "This interim notice explains how information is used when you use the UK client service. You can use the contact above for questions about this notice or your case data."],
  },
  {
    title: "Your account and case",
    blocks: ["We use your sign-in and contact details to run your account. We store the case notes, messages and files you choose to add so you can organise your case. These can contain sensitive information about you and other people. Please share only what your case needs.", "If you connect Gmail, the service uses the permission you grant to help you select messages to add to a case. If you sign in or connect Gmail using Google, those screens load Google's sign-in service."],
  },
  {
    title: "Requesting a solicitor",
    blocks: ["When you ask a particular solicitor for help, that solicitor can review a summary and the names needed for a conflict check. If they approve the case, they can receive the case materials you agreed to share. The solicitor may keep their own professional file. You pay your solicitor directly. If you paid for a service previously, the associated transaction and refund records may still be held."],
  },
  {
    title: "AI and service providers",
    blocks: ["When you choose AI assistance, the service uses the questions, relevant case details or document extracts needed for the feature. It uses OpenAI by default. The UK model policy also supports DeepSeek, a provider in China, if separately enabled for UK clients. The default does not establish which provider handled a particular request. AI suggestions can be wrong; you choose what to rely on.", "Service providers help host accounts and files, process documents, and deliver sign-in and payment features. Processing can take place outside the UK. You can contact support for information about recipients and safeguards for your data."],
  },
  {
    title: "Why we use and keep information",
    blocks: ["We use information to provide the account, case workspace and features you request, to help resolve support issues, to protect accounts and to meet legal obligations. Where a feature asks for consent, you can decline or change your choice. We use technical records to investigate errors and misuse.", "Case files, security records, backups and transaction records serve different purposes and have different retention periods. Removing access to a file does not mean every backup or a solicitor's own copy is immediately erased. Contact us about retention for a specific record."],
  },
  {
    title: "Your rights and complaints",
    blocks: [`Under the UK GDPR you can ask to access, correct, erase, restrict or transfer your personal data, and object to its use, where those rights apply. You can withdraw consent for future processing. Email ${SUPPORT_EMAIL} with your request. You can also complain to the Information Commissioner's Office at ico.org.uk/make-a-complaint.`],
  },
];

export const REFUNDS_SECTIONS: LegalSection[] = [
  {
    title: "1. Who this covers",
    blocks: ["Creating a case and requesting a solicitor are free. ilovelawyer no longer sells AI credits: this policy covers AI credits bought in the past. You pay your solicitor directly for their services."],
  },
  {
    title: "2. Your right to cancel (14 days)",
    blocks: [`If you are a consumer, you can cancel your purchase within 14 days of buying it, without giving a reason. To cancel, email ${SUPPORT_EMAIL} with your name and the email on your account.`],
  },
  {
    title: "3. If you have already started using the service",
    blocks: ["You can ask us to start the service straight away. If you then cancel within the 14 days, we will keep only the part of the price that covers what you used up to the moment you told us you were cancelling, and refund the rest."],
  },
  {
    title: "4. AI credits bought in the past",
    blocks: ["Unused credits can be refunded within 14 days of purchase. Credits that have been used cannot be refunded. [DECISION: whether credits expire and when.]"],
  },
  {
    title: "5. Paying your solicitor",
    blocks: ["You pay your solicitor directly. Contact your solicitor about a refund of legal fees. If you need help with an earlier payment collected by ilovelawyer, contact our support team."],
  },
  {
    title: "6. If something went wrong",
    blocks: [`If the service was faulty, or was not as described, tell us at ${SUPPORT_EMAIL} and we will review it and, where fair, refund you. This policy doesn't affect your legal rights under the Consumer Rights Act 2015.`],
  },
  { title: "7. How refunds are paid", blocks: ["Refunds go back to the original payment method without undue delay, and within 14 days of you telling us you are cancelling. For any other refund, the 14 days run from the day we agree it."] },
  {
    title: "8. Complaints",
    blocks: [`If you are unhappy with how we handled your refund, contact ${SUPPORT_EMAIL}. You can also use [ADR scheme, if any]. Complaints about a solicitor's service go to the solicitor first, and then to the Legal Ombudsman.`],
  },
];

/** The Terms' sections in the legal page's shape, so /terms and the sign-up dialog can't drift apart. */
export function termsToLegalSections(sections: { title: string; paragraphs: string[]; bullets?: string[]; prohibited?: string[]; quote?: string }[]): LegalSection[] {
  return sections.map((s) => ({
    title: s.title,
    blocks: [...s.paragraphs, ...(s.bullets ? [s.bullets] : []), ...(s.prohibited ? [s.prohibited] : []), ...(s.quote ? [s.quote] : [])],
  }));
}

export const legalSectionId = (title: string, i: number) =>
  `s${i + 1}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40)}`;
