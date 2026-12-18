"use client";

import { useEffect, useRef } from "react";
import type { Lang } from "@/lib/i18n/translate";
import { startDesign } from "./design";

/** Runs the gateway page's scroll, typing and mini-app effects. The page is complete without them. */
export function GatewayMotion({ lang }: { lang: Lang }) {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = marker.current?.closest<HTMLElement>(".gw");
    if (!root) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const dictionary = lang === "ko" ? (await import("@/lib/marketing/gateway-ko-text")).KO_TEXT : null;
      if (cancelled) return;
      stop = startDesign(root, (s: string) => dictionary?.[s] ?? s);
    })();
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [lang]);
  return <span ref={marker} hidden />;
}
