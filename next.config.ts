import type { NextConfig } from "next";

/** The hosted dev hosts, which search engines must not index. */
const DEV_HOSTS = String.raw`(?:[a-z0-9-]+-dev\.ilovelawyer\.com|app\.ilovelawyer\.com)`;

const nextConfig: NextConfig = {
  // Lets the dev server be opened at ilovelawyer.localhost (no hosts-file entry needed). Dev only.
  allowedDevOrigins: ["ilovelawyer.localhost", "client-local.ilovelawyer.com"],
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // The page depends on who is asking, so only validate segments that opt in.
    instantInsights: { validationLevel: "manual-warning" },
  },
  async redirects() {
    return [
      // Pages this site doesn't have, which the footer, old links and Google's consent screen point
      // at: they're on the visitor's country's client site.
      { source: "/:page(terms|privacy|refunds|login|signup)", destination: "/go/people?to=:page", permanent: false },
      // The link in the support team's reply emails.
      { source: "/", has: [{ type: "query", key: "support", value: "open" }], destination: "/go/people?to=support", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: DEV_HOSTS }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
