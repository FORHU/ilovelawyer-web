import { lawyerAppUrl, type TenantCode } from "./client-tenant";

// Where the gateway's "For people" and "For lawyers" links go. Every destination is built from the
// names below, never from anything the visitor sends, so /go can't be used as an open redirect.
//
// The hosted origins follow the host the visitor is on, not environment variables, so one build
// works for dev and production.

export const AUDIENCES = ["people", "lawyers"] as const;
export type Audience = (typeof AUDIENCES)[number];

export function isAudience(value: string): value is Audience {
  return AUDIENCES.includes(value as Audience);
}

/** The pages `?to=` can name. Anything else lands on the site's home page. */
const PAGES: Record<Audience, Record<string, (site: TenantCode) => string>> = {
  people: {
    signup: () => "/signup",
    login: () => "/login",
    terms: () => "/terms",
    privacy: () => "/privacy",
    refunds: () => "/refunds",
    support: () => "/cases?support=open",
  },
  lawyers: {
    // UK lawyer sign-up needs an invitation, so an uninvited lawyer asks for access instead.
    signup: (site) => (site === "UK" ? "/contact?topic=pilot" : "/login?tab=signup"),
    login: () => "/login",
    demo: () => "/contact?topic=demo",
  },
};

type Environment = "production" | "dev" | "local";

/** The port ilovelawyer-client runs on locally (its `pnpm dev` and `pnpm dev:https`). */
const LOCAL_CLIENT_PORT = "3004";

/** Which set of sites the request's host belongs with. A host that's none of ours counts as
 * production in a production build, so a proxy's own host name can't send visitors to a dev one. */
function environmentOf(name: string, production: boolean): Environment {
  if (/^(www\.|(uk|ph|kr)-client\.)?ilovelawyer\.com$/.test(name)) return "production";
  if (/^(app|app-dev|(uk|ph|kr)-client-dev)\.ilovelawyer\.com$/.test(name)) return "dev";
  if (/(^|\.)localhost$|^127\.0\.0\.1$|^ilovelawyer\.local$|-local\.ilovelawyer\.com$/.test(name)) return "local";
  return production ? "production" : "local";
}

function originFor(audience: Audience, site: TenantCode, host: string, production: boolean): string {
  const name = host.trim().toLowerCase().split(":")[0] ?? "";
  const prefix = site.toLowerCase();
  const environment = environmentOf(name, production);
  if (environment === "production") return `https://${prefix}${audience === "people" ? "-client" : ""}.ilovelawyer.com`;
  if (environment === "dev") return `https://${prefix}${audience === "people" ? "-client" : ""}-dev.ilovelawyer.com`;
  if (audience === "lawyers") return lawyerAppUrl(site).replace(/\/$/, "");
  // Local: stay on the scheme the gateway was opened with (`pnpm dev:https` uses *.ilovelawyer.com).
  const origin = name.endsWith(".ilovelawyer.com")
    ? `https://${prefix}-client-local.ilovelawyer.com`
    : `http://${prefix}-client.ilovelawyer.localhost`;
  return `${origin}:${LOCAL_CLIENT_PORT}`;
}

export function destination(
  audience: Audience,
  site: TenantCode,
  { to, host, production }: { to: string | null; host: string | null; production: boolean },
): string {
  const pages = PAGES[audience];
  const path = to && Object.hasOwn(pages, to) ? pages[to](site) : "/";
  return `${originFor(audience, site, host ?? "", production)}${path}`;
}
