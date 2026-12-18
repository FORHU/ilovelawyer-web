import { isTenantCode, type TenantCode } from "./client-tenant";

// Which country's site a pair of coordinates falls in. It runs in the visitor's browser, on the
// position the browser gave, so the coordinates themselves are never sent anywhere: only the site
// is remembered (PLACE_COOKIE). The outlines are rough, a few kilometres out at the coast and
// tens at some borders. They only choose between the three sites.

/** The site the browser's position is in, kept for a day so the visitor isn't asked again. "none"
 * records that there was no position or no answer (the IP country decides then), "outside" that
 * the position is in none of the three countries. Set by the page's script, not the server. */
export const PLACE_COOKIE = "place-site";
export const PLACE_NONE = "none";
export const PLACE_OUTSIDE = "outside";
const ONE_DAY_SECONDS = 24 * 60 * 60;

type Point = readonly [lon: number, lat: number];
type Area = readonly Point[];

const box = (west: number, south: number, east: number, north: number): Area => [
  [west, south],
  [east, south],
  [east, north],
  [west, north],
];

const AREAS: Record<TenantCode, readonly Area[]> = {
  PH: [
    box(119.6, 4.9, 126.8, 21.4), // Luzon, the Visayas, Mindanao, Sulu and Batanes
    box(116.8, 7.8, 119.6, 12.0), // Palawan, north of Sabah
  ],
  KR: [
    [
      [126.1, 37.75], [126.68, 37.95], [127.3, 38.32], [128.0, 38.3], [128.37, 38.62], [128.8, 38.25],
      [129.0, 37.9], [129.3, 37.45], [129.5, 36.9], [129.6, 36.0], [129.55, 35.5], [129.4, 35.1],
      [128.6, 34.85], [127.7, 34.6], [126.45, 34.25], [126.1, 34.6], [126.3, 35.5], [126.45, 36.15],
      [126.2, 36.75], [126.4, 37.05], [126.55, 37.45],
    ],
    box(126.1, 33.1, 126.98, 33.6), // Jeju
    box(130.8, 37.4, 130.95, 37.6), // Ulleung
  ],
  UK: [
    [
      // Great Britain, with the Severn estuary, the Forth and the Clyde counted as land.
      [-5.75, 50.03], [-5.2, 49.95], [-4.2, 50.3], [-3.45, 50.2], [-2.45, 50.5], [-1.9, 50.6], [-1.3, 50.65],
      [0.0, 50.75], [0.8, 50.85], [1.45, 51.1], [1.45, 51.4], [1.3, 51.8], [1.75, 52.2], [1.75, 52.95],
      [0.4, 52.95], [0.35, 53.2], [0.3, 53.4], [0.15, 53.6], [-0.1, 54.15], [-0.6, 54.5], [-1.2, 54.7],
      [-1.4, 55.0], [-1.55, 55.65], [-2.0, 55.85], [-2.65, 56.05], [-2.55, 56.35], [-2.4, 56.75],
      [-1.8, 57.2], [-1.75, 57.5], [-2.3, 57.75], [-3.4, 57.75], [-4.2, 57.9], [-3.1, 58.45], [-3.0, 58.65],
      [-5.0, 58.65], [-5.2, 58.0], [-5.7, 57.8], [-5.95, 57.0], [-6.2, 56.7], [-5.7, 56.2], [-5.8, 55.9],
      [-5.8, 55.3], [-5.15, 54.7], [-4.9, 54.6], [-3.65, 54.45], [-3.3, 54.0], [-3.2, 53.8], [-3.3, 53.4],
      [-3.9, 53.35], [-4.7, 53.45], [-4.75, 53.3], [-4.8, 52.8], [-4.25, 52.3], [-4.75, 52.1], [-5.35, 51.85],
      [-4.9, 51.65], [-4.3, 51.55], [-3.2, 51.35], [-3.0, 51.15], [-3.5, 51.22], [-4.2, 51.25], [-4.55, 51.1],
      [-4.7, 50.85], [-5.1, 50.55], [-5.2, 50.4], [-5.55, 50.2],
    ],
    [
      // Northern Ireland.
      [-7.25, 55.2], [-6.0, 55.25], [-5.55, 54.7], [-5.5, 54.35], [-6.1, 54.05], [-6.6, 54.05], [-6.85, 54.28],
      [-7.2, 54.32], [-7.45, 54.18], [-7.9, 54.25], [-8.15, 54.45], [-7.85, 54.65], [-7.45, 54.8], [-7.45, 55.0],
    ],
    box(-3.45, 58.7, -2.35, 59.4), // Orkney
    box(-2.1, 59.8, -0.65, 60.9), // Shetland
    box(-7.75, 55.55, -5.9, 58.55), // The Hebrides
  ],
};

/** Whether the point is inside the outline (even-odd rule). */
function inside(lon: number, lat: number, area: Area): boolean {
  let within = false;
  for (let i = 0, j = area.length - 1; i < area.length; j = i++) {
    const [x1, y1] = area[i];
    const [x2, y2] = area[j];
    if (y1 > lat !== y2 > lat && lon < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) within = !within;
  }
  return within;
}

/** The site whose country the position is in, or null if it's in none of the three. */
export function siteAtPosition(lat: number, lon: number): TenantCode | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  for (const site of Object.keys(AREAS) as TenantCode[]) {
    if (AREAS[site].some((area) => inside(lon, lat, area))) return site;
  }
  return null;
}

/** A site from the cookie's value, or null for "none" or anything made up. */
export function placeSite(value: string | null | undefined): TenantCode | null {
  return isTenantCode(value) ? value : null;
}

/** What the browser's position says: a site, that it's in none of them, or nothing (no position). */
export type Place = TenantCode | typeof PLACE_OUTSIDE | null;

/** The cookie text to assign to document.cookie. `secure` on https. */
export function placeCookie(place: Place, secure: boolean): string {
  return [`${PLACE_COOKIE}=${place ?? PLACE_NONE}`, "Path=/", `Max-Age=${ONE_DAY_SECONDS}`, "SameSite=Lax", ...(secure ? ["Secure"] : [])].join("; ");
}
