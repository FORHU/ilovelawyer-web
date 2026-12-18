import { $, easeGlide, reduced, stacked } from "./runtime";

// One scroll, one step. The page has a handful of stops (hero, phone, products, closing, footer) and
// a wheel gesture, a swipe or a key press moves to the next one, or back to the one before, with a
// glide that the scripts' scroll-linked animations follow (so stepping up plays them backwards).
// Nothing here is CSS scroll-snap, and nothing glides on its own: a step only ever starts from the
// visitor's input (or a link that asks for a stop, S.stepTo).
//
// With reduced motion the page scrolls as the browser does, and popup windows (a modal dialog, an
// open menu) are left alone.

const WHEEL_PAUSE = 180; // ms without a wheel event that ends a gesture (momentum counts as the same gesture)
const WHEEL_MIN = 4; // px of wheel travel that start a step
const SWIPE_MIN = 24; // px of vertical swipe that make a step
const NEAR = 6; // px: closer than this to a stop counts as being on it
const ZOOM_MS = 3400; // the phone -> products zoom

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** @param {ReturnType<import("./runtime").createRuntime>} rt */
export function startStepper(rt) {
  const S = rt.shared;
  const html = document.documentElement;
  const sec = $("intoPhone");
  /** @type {null | { y0: number, y1: number, ms: number, t0: number }} */
  let anim = null;

  // ---- where the stops are ----
  const topOf = (el) => (el ? el.getBoundingClientRect().top + scrollY : null);
  /** The stops, top to bottom, as {key, y}. Read fresh each time: the layout changes with the window. */
  function stops() {
    const vh = innerHeight;
    const max = Math.max(0, html.scrollHeight - vh);
    const list = [{ key: "hero", y: 0 }];
    let zoom = null; // the stretch from the pinned phone to the settled products, which is one step
    if (sec && !stacked()) {
      const range = sec.offsetHeight - vh - vh * (+sec.dataset.z || 0);
      const phone = sec.offsetTop + range * 0.3;
      const products = sec.offsetTop + sec.offsetHeight - vh;
      list.push({ key: "phone", y: phone }, { key: "products", y: products });
      zoom = [phone, products];
    } else {
      if (sec) list.push({ key: "phone", y: topOf(sec) });
      const p = $("products");
      if (p) list.push({ key: "products", y: topOf(p) - 64 });
    }
    const closing = rt.root.querySelector(".close2");
    if (closing) list.push({ key: "closing", y: topOf(closing) });
    list.push({ key: "footer", y: max });
    const sorted = list
      .map((s) => ({ ...s, y: clamp(Math.round(s.y), 0, max) }))
      .sort((a, b) => a.y - b.y)
      .filter((s, i, all) => i === 0 || s.y - all[i - 1].y > NEAR);
    // a stretch taller than the screen moves about one screen per step (not the hero's, not the zoom)
    const out = [];
    sorted.forEach((s, i) => {
      const prev = sorted[i - 1];
      if (prev) {
        const gap = s.y - prev.y;
        const whole = stacked() ? true : prev.y >= (zoom ? zoom[1] - NEAR : 0);
        if (whole && gap > vh * 1.15) {
          const n = Math.ceil(gap / vh);
          for (let k = 1; k < n; k++) out.push({ key: prev.key + "+" + k, y: Math.round(prev.y + (gap * k) / n) });
        }
      }
      out.push(s);
    });
    return { list: out, zoom };
  }

  function duration(y0, y1, zoom) {
    const d = Math.abs(y1 - y0), vh = innerHeight;
    if (zoom) {
      const [a, b] = zoom;
      const overlap = Math.min(Math.max(y0, y1), b) - Math.max(Math.min(y0, y1), a);
      if (overlap > (b - a) * 0.6) return ZOOM_MS;
    }
    if (stacked()) return clamp(1500 + 700 * (d / vh), 1500, 2200);
    return clamp(750 + 500 * (d / vh), 750, 1700);
  }

  // ---- the glide ----
  /** Draws every scroll-linked animation for this scroll position now, not on the next frame. */
  function sync() {
    S.flyFrame && S.flyFrame();
    S.zoomFrame && S.zoomFrame();
    S.ipvFrame && S.ipvFrame();
    dispatchEvent(new Event("scroll"));
  }
  const settle = () => {
    anim = null;
    html.style.scrollBehavior = "";
  };
  rt.onStop(settle);

  function glideTo(y1, ms) {
    const y0 = scrollY;
    if (Math.abs(y1 - y0) < 1) return;
    html.style.scrollBehavior = "auto";
    anim = { y0, y1, ms, t0: 0 };
    const me = anim;
    const tick = (now) => {
      if (anim !== me) return;
      if (!me.t0) me.t0 = now;
      const k = clamp((now - me.t0) / me.ms, 0, 1);
      scrollTo({ top: me.y0 + (me.y1 - me.y0) * easeGlide(k), left: 0, behavior: "instant" });
      sync();
      if (k < 1) rt.raf(tick);
      else settle();
    };
    rt.raf(tick);
  }

  /** One step down (1) or up (-1) from where the page is now. */
  function step(dir) {
    if (anim) return;
    const { list, zoom } = stops();
    const here = scrollY;
    const to = dir > 0 ? list.find((s) => s.y > here + NEAR) : [...list].reverse().find((s) => s.y < here - NEAR);
    if (to) glideTo(to.y, duration(here, to.y, zoom));
  }

  /** A link's request for a stop ("products", ...) or a position. */
  S.stepTo = (target) => {
    const { list, zoom } = stops();
    const y = typeof target === "number" ? target : list.find((s) => s.key === target)?.y;
    if (y == null) return;
    if (reduced()) {
      scrollTo({ top: y, behavior: "smooth" });
      return;
    }
    settle();
    glideTo(y, duration(scrollY, y, zoom));
  };
  rt.onStop(() => (S.stepTo = null));

  // ---- when to leave the page's scrolling alone ----
  const popupOpen = () => !!document.querySelector('dialog[open], [aria-modal="true"], .gw details[open]');
  const bypass = () => reduced() || popupOpen();

  // ---- wheel and trackpad: one gesture, one step ----
  let lastWheel = 0, travelled = 0, spent = false;
  rt.on(
    window,
    "wheel",
    (e) => {
      if (bypass() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = e.timeStamp;
      if (now - lastWheel > WHEEL_PAUSE) {
        spent = false;
        travelled = 0;
      }
      lastWheel = now;
      if (spent) return; // the rest of this flick, and its momentum
      travelled += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      if (Math.abs(travelled) < WHEEL_MIN) return;
      spent = true; // even if a step is playing: this flick doesn't carry over to the next
      step(travelled > 0 ? 1 : -1);
    },
    { passive: false },
  );

  // ---- touch: a vertical swipe of SWIPE_MIN or more is one step; the product cards keep their sideways swipes ----
  /** @type {null | { x: number, y: number, mode: "" | "step" | "native", spent: boolean, inRow: boolean }} */
  let touch = null;
  rt.on(
    window,
    "touchstart",
    (e) => {
      touch = null;
      if (bypass() || e.touches.length !== 1) return;
      const t = e.touches[0];
      touch = { x: t.clientX, y: t.clientY, mode: "", spent: false, inRow: !!(e.target.closest && e.target.closest(".pr-row")) };
    },
    { passive: true },
  );
  rt.on(
    window,
    "touchmove",
    (e) => {
      if (!touch || bypass()) return;
      const t = e.touches[0];
      const dx = t.clientX - touch.x, dy = t.clientY - touch.y;
      if (!touch.mode) touch.mode = touch.inRow && Math.abs(dx) > Math.abs(dy) ? "native" : "step";
      if (touch.mode === "native") return;
      if (e.cancelable) e.preventDefault(); // the page never scrolls by itself from the first move
      if (touch.spent || Math.abs(dy) < SWIPE_MIN || Math.abs(dy) < Math.abs(dx)) return;
      touch.spent = true;
      step(dy < 0 ? 1 : -1);
    },
    { passive: false },
  );
  const endTouch = () => (touch = null);
  rt.on(window, "touchend", endTouch, { passive: true });
  rt.on(window, "touchcancel", endTouch, { passive: true });

  // ---- keys ----
  rt.on(window, "keydown", (e) => {
    if (bypass() || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const el = e.target instanceof Element ? e.target : null;
    if (el && el.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
    let dir = 0, edge = "";
    switch (e.key) {
      case "ArrowDown":
      case "PageDown":
        dir = 1;
        break;
      case "ArrowUp":
      case "PageUp":
        dir = -1;
        break;
      case " ":
      case "Spacebar":
        if (el && el.closest('button, a, summary, [role="button"]')) return; // those use Space themselves
        dir = e.shiftKey ? -1 : 1;
        break;
      case "Home":
        edge = "first";
        break;
      case "End":
        edge = "last";
        break;
      default:
        return;
    }
    e.preventDefault();
    if (e.repeat || anim) return;
    if (edge) {
      const { list, zoom } = stops();
      const to = edge === "first" ? list[0].y : list[list.length - 1].y;
      if (Math.abs(to - scrollY) > NEAR) glideTo(to, duration(scrollY, to, zoom));
    } else step(dir);
  });
}
