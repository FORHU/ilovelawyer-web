/** The countries with their own ilovelawyer sites. Keep in sync with ilovelawyer-client's
 * src/lib/tenant/client-tenant.ts. */
export const TENANT_CODES = ["PH", "UK", "KR"] as const;

export type TenantCode = (typeof TENANT_CODES)[number];

/** Narrows an untrusted string (a header, a form field) to a known country. */
export function isTenantCode(value: unknown): value is TenantCode {
  return TENANT_CODES.includes(value as TenantCode);
}

/** Where a visitor from any other country is sent. */
export const DEFAULT_SITE: TenantCode = "UK";

/** The lawyer app (ilovelawyer-app) for each country. Only a local run reads these; the hosted
 * addresses follow the host (lib/tenant/destinations.ts). */
const LAWYER_APP_URLS: Record<TenantCode, string> = {
  UK: process.env.NEXT_PUBLIC_LAWYER_APP_URL_UK ?? "http://uk.ilovelawyer.local:3002",
  PH: process.env.NEXT_PUBLIC_LAWYER_APP_URL_PH ?? "http://ph.ilovelawyer.local:3002",
  KR: process.env.NEXT_PUBLIC_LAWYER_APP_URL_KR ?? "http://kr.ilovelawyer.local:3002",
};

export function lawyerAppUrl(site: TenantCode): string {
  return LAWYER_APP_URLS[site];
}
