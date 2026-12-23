import { $, reduced, stacked } from "./runtime";

// The one move the page makes by itself, on wide screens: from the hero, one scroll glides down to
// the phone (the photos fly in on the way); from the phone, one scroll up glides back to the hero.
// Scrolling the other way during a glide turns it round. Everything else scrolls as the browser
// does. At the phone, a scroll down is held until the headline has slid in, then the page goes on.
// On the stacked, phone layout, with reduced motion, in a dialog or an open menu, the page is left
// alone, so on a phone it follows the finger.
//
// Also S.stepTo(y), the smooth scroll the "Get started" links use to reach the products.

const TURN = 12; // px of scrolling the other way that turn a glide round: a flick can bounce back a little

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const soft = (k) => -(Math.cos(Math.PI * k) - 1) / 2; // a gentle start and finish
const out = (k) => 1 - (1 - k) * (1 - k); // sets off at once: for a page that is already moving
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

/** @param {ReturnType<import("./runtime").createRuntime>} rt */
export function startGlide(rt) {
  const S = rt.shared;
  const sec = $("intoPhone");
  const html = document.documentElement;
  if (!sec) return;
  const wide = () => innerWidth > 980;
  const top = () => Math.round(sec.getBoundingClientRect().top + scrollY);
  const popupOpen = () => !!document.querySelector('dialog[open], [aria-modal="true"], .gw details[open]');
  const bypass = () => stacked() || popupOpen();

  /** @type {null | { dir: 1 | -1, story: boolean }} which way it goes, and whether between the hero and the phone */
  let gliding = null;
  let against = 0;
  const stop = () => {
    gliding = null;
    against = 0;
    html.style.scrollBehavior = "";
  };
  /** Scrolls to y over `ms`, with `curve`. It replaces a glide that is playing. */
  function run(y1, ms, curve, story = false) {
    const y0 = scrollY;
    stop();
    if (Math.abs(y1 - y0) < 2) return;
    const me = (gliding = { dir: y1 > y0 ? 1 : -1, story });
    html.style.scrollBehavior = "auto";
    const t0 = performance.now();
    const go = (now) => {
      if (gliding !== me) return;
      const k = clamp((now - t0) / ms, 0, 1);
      const y = Math.round(y0 + (y1 - y0) * curve(k));
      if (y !== Math.round(scrollY)) scrollTo(0, y);
      if (k < 1) rt.raf(go);
      else stop();
    };
    rt.raf(go);
  }
  rt.onStop(stop);

  // On a phone, a glide a link started stops as soon as the visitor touches or scrolls the page.
  const letGo = () => { if (gliding && stacked()) stop(); };
  ["touchstart", "wheel", "keydown"].forEach((type) => rt.on(window, type, letGo, { passive: true }));

  // ---- the links: smooth to a position ----
  S.stepTo = (y) => {
    const end = html.scrollHeight - innerHeight;
    y = Math.round(clamp(y, 0, end));
    if (reduced()) { scrollTo({ top: y, behavior: "smooth" }); return; }
    const d = Math.abs(y - scrollY);
    const ms = wide() ? clamp(d * 0.75, 750, 1700) : clamp(d * 1.6, 1500, 2200);
    run(y, ms, wide() ? ease : soft);
  };
  rt.onStop(() => (S.stepTo = null));

  // ---- hero <-> phone ----
  // At the phone, hold the page until every word has slid in, then let scrolling carry on.
  let doneAt = 0; // when the headline came in
  const textIn = () => {
    if (!((S.head || 0) >= 1)) { doneAt = 0; return false; }
    if (!doneAt) doneAt = performance.now();
    return performance.now() - doneAt > 350;
  };
  rt.every(textIn, 100); // so that the wait runs from then, not from the visitor's next scroll
  const hold = (dir) => {
    if (bypass() || dir <= 0) return false;
    return Math.abs(scrollY - top()) <= 6 && !textIn();
  };
  /** Where this gesture would glide to, if anywhere. */
  const want = (dir) => {
    if (bypass()) return null;
    const t = top(), y = scrollY;
    if (dir > 0 && y < t - 4) return t; // in the hero, going down: glide to the phone
    if (dir < 0 && y > 4 && y <= t + 4) return 0; // at the phone, going up: glide back to the hero
    return null;
  };
  const toPhone = (to) => run(to, clamp(Math.abs(to - scrollY) * 1.1, 1000, 1600), soft, true);
  /** Scrolling `px` in `dir` during a glide. Going the other way turns back a glide between the hero and
   * the phone, and stops one a link started. True if the browser is to scroll instead. */
  const during = (dir, px) => {
    if (dir === gliding.dir) { against = 0; return false; }
    against += px;
    if (against < TURN) return false;
    if (!gliding.story) { stop(); return true; }
    const to = dir > 0 ? top() : 0;
    run(to, clamp(Math.abs(to - scrollY) * 1.1, 400, 1200), out, true);
    return false;
  };

  let lastWheel = 0, armed = true;
  rt.on(
    window,
    "wheel",
    (e) => {
      if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const now = performance.now(), gap = now - lastWheel;
      lastWheel = now;
      if (gap > 180) { armed = true; against = 0; } // a new gesture; momentum from the last one doesn't count
      if (gliding) {
        armed = false;
        if (during(dir, Math.abs(e.deltaY) * (e.deltaMode ? 16 : 1))) armed = true; // the rest of this scroll counts
        else e.preventDefault();
        return;
      }
      if (hold(dir)) { e.preventDefault(); return; }
      const to = want(dir);
      if (to == null) return;
      e.preventDefault();
      if (armed) { armed = false; toPhone(to); }
    },
    { passive: false },
  );
  rt.on(window, "keydown", (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName || "")) return;
    const up = ["ArrowUp", "PageUp", "Home"].includes(e.key) || (e.key === " " && e.shiftKey);
    if (!up && !["ArrowDown", "PageDown", " ", "End"].includes(e.key)) return;
    if (gliding) {
      if (e.key === "Home" || e.key === "End") stop(); // the browser goes all the way
      else if (!during(up ? -1 : 1, TURN)) e.preventDefault();
    } else if (!up && hold(1)) e.preventDefault();
  });

  let sy = null, sx = 0, vertical = null, target = null;
  rt.on(
    window,
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) { sy = null; return; }
      sy = e.touches[0].clientY;
      sx = e.touches[0].clientX;
      vertical = null;
      target = null;
    },
    { passive: true },
  );
  rt.on(
    window,
    "touchmove",
    (e) => {
      if (sy == null) return;
      const dy = e.touches[0].clientY - sy, dx = e.touches[0].clientX - sx;
      if (gliding) {
        if (dy && Math.abs(dy) > Math.abs(dx)) {
          against = 0; // dy is the whole swipe so far
          during(dy < 0 ? 1 : -1, Math.abs(dy));
          if (!gliding) { sy = null; return; }
        }
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (vertical == null && (Math.abs(dy) > 6 || Math.abs(dx) > 6)) {
        vertical = Math.abs(dy) > Math.abs(dx);
        if (vertical) target = want(dy < 0 ? 1 : -1);
      }
      if (vertical && (target != null || hold(dy < 0 ? 1 : -1)) && e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  rt.on(
    window,
    "touchend",
    () => {
      if (target != null && !gliding) toPhone(target);
      sy = null;
      target = null;
    },
    { passive: true },
  );
}
