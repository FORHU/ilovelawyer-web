import type { MetadataRoute } from "next";
import { isProductionHost, ORIGIN, requestHost } from "@/lib/seo";

// Every host lets crawlers in: off production the pages say noindex, which a crawler can only read
// on a page it may fetch.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const rules = { userAgent: "*", allow: "/" };
  return isProductionHost(await requestHost()) ? { rules, sitemap: `${ORIGIN}/sitemap.xml` } : { rules };
}
