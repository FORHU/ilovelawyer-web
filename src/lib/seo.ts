import { headers } from "next/headers";
import type { Metadata } from "next";

/** Where the site lives for search engines. */
export const ORIGIN = "https://ilovelawyer.com";

const PRODUCTION_HOSTS = ["ilovelawyer.com", "www.ilovelawyer.com"];

/** A Host header that is a plain host name with an optional port, safe to put in a URL. */
const PLAIN_HOST = /^[a-z0-9.-]+(:\d+)?$/i;

const nameOf = (host: string | null | undefined) => (host ?? "").split(":")[0]!.trim().toLowerCase();

/** Whether search engines may index the site on this host. False for dev, staging and local. */
export function isProductionHost(host: string | null | undefined): boolean {
  return PRODUCTION_HOSTS.includes(nameOf(host));
}

/** The host the visitor asked for. Behind the reverse proxy it arrives as X-Forwarded-Host. */
export async function requestHost(): Promise<string | null> {
  const h = await headers();
  return h.get("x-forwarded-host") ?? h.get("host");
}

/** The absolute URL of a public file. Social sites need one; off production it's on the host that
 * was asked, so a preview can be tried there. */
function fileUrl(host: string | null | undefined, path: string): string {
  if (!host || isProductionHost(host) || !PLAIN_HOST.test(host)) return `${ORIGIN}${path}`;
  const name = nameOf(host);
  const local = name === "localhost" || name.endsWith(".localhost") || name === "127.0.0.1";
  return `${local ? "http" : "https"}://${host.toLowerCase()}${path}`;
}

/** The landing page's robots, canonical and preview image as requested on `host`. */
export function pageSeo(host: string | null | undefined): {
  robots: Metadata["robots"];
  alternates?: Metadata["alternates"];
  url?: string;
  image: string;
} {
  const image = fileUrl(host, "/gateway/hero.jpg");
  if (!isProductionHost(host)) return { robots: { index: false, follow: true }, image };
  const url = `${ORIGIN}/`;
  return { robots: { index: true, follow: true }, alternates: { canonical: url }, url, image };
}
