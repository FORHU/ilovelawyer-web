"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import type { GatewayCopy } from "@/lib/marketing/gateway";
import { DEFAULT_SITE, type TenantCode } from "@/lib/tenant/client-tenant";
import { PLACE_OUTSIDE, placeCookie, siteAtPosition, type Place } from "@/lib/tenant/place";

const DISMISSED = "gateway.location-notice-dismissed";
const NOTICE_MS = 20_000;

/** Where the browser's position is: a country's site, outside all three, or null for no position
 * (refused, unavailable, no answer). */
function locate(): Promise<Place> {
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve(siteAtPosition(coords.latitude, coords.longitude) ?? PLACE_OUTSIDE),
      () => resolve(null),
      { maximumAge: 60 * 60 * 1000, timeout: 15_000 },
    );
  });
}

const wasDismissed = () => {
  try {
    return sessionStorage.getItem(DISMISSED) === "1";
  } catch {
    return false;
  }
};

/**
 * Asks the browser for the visitor's position when the page opens (`ask`), so the country's site
 * can follow where they are rather than where their IP address says. Allowing it, refusing it or
 * not answering all leave the page working: the position only decides which country, and only its
 * result (the site, in a cookie for a day) leaves the page. `country` is the one the page was
 * built for; if the position says another, the page is rebuilt for it (language, links).
 *
 * A visitor whose country has no site (`outside`: by IP, or because the position says so) gets a
 * notice that says so and where they're sent instead. It waits for the position, so someone whose
 * VPN says one thing and whose position another is only told if the position agrees.
 */
export function PositionRouting({
  country,
  ask,
  outside,
  notice,
}: {
  country: TenantCode;
  ask: boolean;
  outside: boolean;
  notice: GatewayCopy["notice"];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const tell = () => !wasDismissed() && setOpen(true);
    if (!ask || !("geolocation" in navigator)) {
      if (outside) tell();
      return;
    }
    let current = true;
    void locate().then((place) => {
      if (!current) return;
      document.cookie = placeCookie(place, location.protocol === "https:");
      const site: TenantCode | null = place === PLACE_OUTSIDE ? DEFAULT_SITE : place;
      if (site && site !== country) router.refresh();
      if (place === PLACE_OUTSIDE || (place === null && outside)) tell();
    });
    return () => {
      current = false;
    };
  }, [ask, outside, country, router]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => setOpen(false), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [open]);

  const close = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(DISMISSED, "1");
    } catch {}
  };

  // "Choose a country": closes the notice and takes the visitor to the country buttons in the
  // footer. The footer is revealed from beneath the page, so it is only visible at the very bottom.
  // It jumps rather than scrolls: a scroll that long passes through the phone story, whose scripts
  // catch a scroll and glide it to their own stops.
  const choose = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    close();
    const picker = document.getElementById("country");
    if (!picker) return;
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    picker.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus({ preventScroll: true });
    picker.classList.remove("pick");
    void picker.offsetWidth;
    picker.classList.add("pick");
  };

  // The live region is always there, so a screen reader announces what's put in it.
  return (
    <div className="notice-live" role="status">
      {open && (
        <div className="notice">
          <div className="notice-text">
            <strong>{notice.title}</strong>
            <p>{notice.body}</p>
            <a href="#country" onClick={choose}>
              {notice.choose}
            </a>
          </div>
          <button type="button" className="notice-x" aria-label={notice.close} onClick={close}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
      )}
    </div>
  );
}
