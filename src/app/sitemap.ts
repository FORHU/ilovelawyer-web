import type { MetadataRoute } from "next";
import { isProductionHost, ORIGIN, requestHost } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return isProductionHost(await requestHost()) ? [{ url: `${ORIGIN}/` }] : [];
}
