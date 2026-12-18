import type { GatewayCopy } from "./gateway";

// The words around the gateway page in Korean (the page's own copy is in gateway-ko-text.ts). A draft
// translation: a native speaker still has to review it, above all the footer disclaimer.

export const GATEWAY_KO: GatewayCopy = {
  meta: {
    title: "ilovelawyer: 내 법률 문제의 모든 것을 명확하게",
    description:
      "ilovelawyer는 법률 문서를 정리하고 순서대로 배열한 뒤 출처와 함께 쉬운 말로 설명합니다. 법률 문제가 있는 개인과 이를 돕는 변호사를 위한 서비스입니다.",
  },
  nav: {
    home: "ilovelawyer 홈",
    brandLine: "LEGAL INTELLIGENCE",
    people: "개인",
    lawyers: "변호사",
    signIn: "로그인",
    signInPerson: "개인 회원 로그인",
    signInLawyer: "변호사 로그인",
    start: "시작하기",
    menu: "메뉴",
  },
  footer: {
    tagline: "내 법률 문제의 모든 것을 명확하게.",
    product: "제품",
    company: "회사",
    legal: "법적 고지",
    demo: "데모 신청",
    contact: "문의하기",
    terms: "이용약관",
    privacy: "개인정보처리방침",
    refunds: "환불 정책",
    disclaimer:
      "ilovelawyer는 소프트웨어 플랫폼이며 법률사무소가 아니고, 법률 자문을 제공하지 않습니다. AI 기능은 이용자의 문서에 담긴 정보를 정리하고 설명할 뿐이며, 자격을 갖춘 변호사의 자문을 대신하지 않습니다. © 2026 ilovelawyer",
    country: "국가:",
    countries: { UK: "영국", PH: "필리핀", KR: "대한민국" },
  },
  notice: {
    title: "아직 이 지역에서는 ilovelawyer를 이용하실 수 없습니다",
    body: "현재 필리핀, 대한민국, 영국에서 서비스를 제공하고 있습니다. 페이지는 자유롭게 둘러보실 수 있으며, 영국 사이트로 안내해 드립니다. 다른 국가를 선택하실 수도 있습니다.",
    choose: "국가 선택",
    close: "닫기",
  },
  getStarted: {
    title: "무슨 일이 있었나요?",
    body: "편한 말로 알려 주세요. 다음 단계에서 해당 국가 사이트의 계정을 만들면, 작성한 이야기가 그대로 남아 있습니다.",
    placeholder: "예: 지난주에 팀장이 예고도 없이 저를 해고했어요…",
    label: "내 이야기",
    disclaimer: "AI 안내이며 법률 자문이 아닙니다.",
    submit: "계속",
    close: "닫기",
  },
};
