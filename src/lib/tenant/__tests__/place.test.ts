import { describe, it, expect } from "vitest";
import { isUnsupportedCountry, pickSite } from "../geo";
import { placeCookie, placeSite, siteAtPosition } from "../place";

// [name, lat, lon]
const IN: Record<string, [string, number, number][]> = {
  PH: [
    ["Manila", 14.6, 120.98], ["Cebu", 10.32, 123.89], ["Davao", 7.07, 125.46], ["Zamboanga", 6.91, 122.07],
    ["Puerto Princesa", 9.74, 118.74], ["Basco", 20.45, 121.97], ["Bongao", 5.03, 119.77], ["Balabac", 7.99, 117.05],
  ],
  KR: [
    ["Seoul", 37.57, 126.98], ["Busan", 35.18, 129.07], ["Incheon", 37.46, 126.7], ["Daegu", 35.87, 128.6],
    ["Gwangju", 35.16, 126.85], ["Jeju", 33.5, 126.53], ["Sokcho", 38.2, 128.59], ["Gangneung", 37.75, 128.9],
    ["Mokpo", 34.81, 126.39], ["Paju", 37.76, 126.78], ["Ulsan", 35.54, 129.31], ["Ulleung", 37.48, 130.9],
  ],
  UK: [
    ["London", 51.51, -0.13], ["Birmingham", 52.48, -1.9], ["Manchester", 53.48, -2.24], ["Liverpool", 53.41, -2.99],
    ["Bristol", 51.45, -2.59], ["Cardiff", 51.48, -3.18], ["Swansea", 51.62, -3.94], ["Edinburgh", 55.95, -3.19],
    ["Glasgow", 55.86, -4.25], ["Aberdeen", 57.15, -2.1], ["Inverness", 57.48, -4.22], ["Belfast", 54.6, -5.93],
    ["Derry", 54.99, -7.32], ["Plymouth", 50.37, -4.14], ["Newcastle", 54.97, -1.61], ["Norwich", 52.63, 1.3],
    ["Penzance", 50.12, -5.54], ["Lerwick", 60.15, -1.15], ["Kirkwall", 58.98, -2.96], ["Stornoway", 58.21, -6.39],
    ["Carlisle", 54.89, -2.93], ["Dover", 51.13, 1.31], ["Holyhead", 53.31, -4.63], ["Newry", 54.18, -6.34],
  ],
};

const OUT: [string, number, number][] = [
  ["Dublin", 53.35, -6.26], ["Cork", 51.9, -8.47], ["Dundalk", 54.0, -6.4], ["Monaghan", 54.25, -6.97],
  ["Letterkenny", 54.95, -7.73], ["Douglas", 54.15, -4.48], ["Paris", 48.86, 2.35], ["Calais", 50.95, 1.86],
  ["New York", 40.71, -74.0], ["Tokyo", 35.68, 139.69], ["Fukuoka", 33.59, 130.4], ["Tsushima", 34.2, 129.3],
  ["Pyongyang", 39.02, 125.75], ["Kaesong", 37.97, 126.56], ["Taipei", 25.03, 121.56], ["Kaohsiung", 22.63, 120.3],
  ["Kota Kinabalu", 5.98, 116.07], ["Sandakan", 5.84, 118.1], ["Manado", 1.49, 124.85], ["Singapore", 1.35, 103.82],
  ["Reykjavik", 64.15, -21.94], ["Null Island", 0, 0],
];

describe("siteAtPosition", () => {
  for (const [site, places] of Object.entries(IN)) {
    it.each(places)(`puts %s in ${site}`, (_name, lat, lon) => {
      expect(siteAtPosition(lat, lon)).toBe(site);
    });
  }

  it.each(OUT)("puts %s in none of them", (_name, lat, lon) => {
    expect(siteAtPosition(lat, lon)).toBeNull();
  });

  it("ignores a position that isn't one", () => {
    for (const [lat, lon] of [[NaN, 0], [0, Infinity], [91, 0], [0, 181]]) expect(siteAtPosition(lat, lon)).toBeNull();
  });
});

describe("the position cookie", () => {
  it("remembers the site for a day, or that there was none", () => {
    expect(placeCookie("KR", true)).toBe("place-site=KR; Path=/; Max-Age=86400; SameSite=Lax; Secure");
    expect(placeCookie(null, false)).toBe("place-site=none; Path=/; Max-Age=86400; SameSite=Lax");
    expect(placeCookie("outside", false)).toBe("place-site=outside; Path=/; Max-Age=86400; SameSite=Lax");
  });

  it("only reads back a real site", () => {
    expect(placeSite("PH")).toBe("PH");
    for (const value of ["none", "outside", "US", "", null, undefined]) expect(placeSite(value)).toBeNull();
  });
});

describe("pickSite with a position", () => {
  it("follows the position over the IP country, and the visitor's own pick over both", () => {
    expect(pickSite({ place: "KR", country: "GB" })).toBe("KR");
    expect(pickSite({ choice: "PH", place: "KR", country: "GB" })).toBe("PH");
  });

  it("falls back to the IP country when the position gave no site", () => {
    expect(pickSite({ place: "none", country: "PH" })).toBe("PH");
    expect(pickSite({ place: "US", country: "KR" })).toBe("KR");
  });

  it("sends someone placed outside all three to the UK, whatever their IP says", () => {
    expect(pickSite({ place: "outside", country: "KR" })).toBe("UK");
    expect(pickSite({ choice: "PH", place: "outside", country: "KR" })).toBe("PH");
  });
});

describe("isUnsupportedCountry", () => {
  it("is true for a real country with no site", () => {
    for (const country of ["US", "JP", "us", " DE "]) expect(isUnsupportedCountry(country)).toBe(true);
  });

  it("is false for the three, and for what says nothing about the visitor", () => {
    for (const country of ["PH", "KR", "GB", "gb", "XX", "T1", "", "toString", null, undefined]) {
      expect(isUnsupportedCountry(country)).toBe(false);
    }
  });
});
