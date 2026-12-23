import { $, reduced } from "./runtime";

// The one move the page makes by itself: from the hero, one scroll glides down to the phone (the
// photos fly in on the way); from the phone, one scroll up glides back to the hero. Everything
// else scrolls as the browser does. At the phone, a scroll down is held until the headline has
// slid in, then the page goes on. Reduced motion, a dialog or an open menu: the page is left alone.
//
// Also S.stepTo(y), the smooth scroll the "Get started" links use to reach the products.

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const soft = (k) => -(Math.cos(Math.PI * k) - 1) / 2; // a gentle start and finish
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
  const bypass = () => reduced() || popupOpen();

  let gliding = false;
  /** Scrolls to y over `ms`, with `curve`; `done` runs at the end. */
  function run(y1, ms, curve) {
    const y0 = scrollY;
    if (Math.abs(y1 - y0) < 2) return;
    gliding = true;
    const before = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    const t0 = performance.now();
    const go = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      const y = Math.round(y0 + (y1 - y0) * curve(k));
      if (y !== Math.round(scrollY)) scrollTo(0, y);
      if (k < 1) rt.raf(go);
      else {
        html.style.scrollBehavior = before;
        gliding = false;
      }
    };
    rt.raf(go);
  }
  rt.onStop(() => { html.style.scrollBehavior = ""; });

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
  let doneAt = 0;
  const textIn = () => {
    const on = wide() ? (S.head || 0) >= 1 : sec.classList.contains("hd");
    if (!on) { doneAt = 0; return false; }
    if (!doneAt) doneAt = performance.now();
    return performance.now() - doneAt > (wide() ? 350 : 900);
  };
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
  const toPhone = (to) => run(to, clamp(Math.abs(to - scrollY) * 1.1, 1000, 1600), soft);

  let lastWheel = 0, armed = true;
  rt.on(
    window,
    "wheel",
    (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const now = performance.now(), gap = now - lastWheel;
      lastWheel = now;
      if (gap > 180) armed = true; // a new gesture; momentum from the last one doesn't count
      if (gliding || hold(e.deltaY > 0 ? 1 : -1)) { e.preventDefault(); return; }
      const to = want(e.deltaY > 0 ? 1 : -1);
      if (to == null) return;
      e.preventDefault();
      if (armed) { armed = false; toPhone(to); }
    },
    { passive: false },
  );
  rt.on(window, "keydown", (e) => {
    if (!["ArrowDown", "PageDown", " ", "End"].includes(e.key) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || "")) return;
    if (gliding || hold(1)) e.preventDefault();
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
      if (gliding) { e.preventDefault(); return; }
      const dy = e.touches[0].clientY - sy, dx = e.touches[0].clientX - sx;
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
