// The page's infinite animations (the orbs, the rings, the monitors' glow, the blinking cursor) run
// all the time, in sections nobody is looking at as well, and each one costs a frame's worth of work
// while the cards fly into the phone. This pauses the ones in a section that is off screen
// or hidden and lets them go again when it comes back.

/** The parts of the page whose animations are paused while they can't be seen. */
const PARTS = "#ipv, #products .pr-card, #intoPhone .ip-stage";

const endless = (a) => {
  try {
    return a.effect?.getComputedTiming().iterations === Infinity;
  } catch {
    return false;
  }
};

/** @param {ReturnType<import("./runtime").createRuntime>} rt */
export function startOffscreenPause(rt) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const parts = [...rt.root.querySelectorAll(PARTS)];
  /** @type {Map<Element, Animation[]>} */
  const paused = new Map();

  const seen = (el) => {
    const r = el.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false;
    return getComputedStyle(el).visibility !== "hidden";
  };
  const update = () => {
    for (const el of parts) {
      const was = paused.get(el);
      if (seen(el)) {
        if (was) {
          was.forEach((a) => a.play());
          paused.delete(el);
        }
      } else if (!was) {
        const running = el.getAnimations({ subtree: true }).filter((a) => a.playState === "running" && endless(a));
        if (running.length) {
          running.forEach((a) => a.pause());
          paused.set(el, running);
        }
      }
    }
  };

  // At most a few times a second: the scroll-linked parts rewrite styles every frame, and this need not follow it.
  let queued = 0;
  const soon = () => {
    if (!queued) queued = rt.later(() => { queued = 0; update(); }, 160);
  };
  rt.on(window, "scroll", soon, { passive: true });
  rt.on(window, "resize", soon);
  // the cards and the phone hide and show their layers by style, which no scroll event reports
  new rt.observers.MutationObserver(soon).observe(rt.root, { subtree: true, attributes: true, attributeFilter: ["style"] });
  rt.later(update, 600);
  rt.onStop(() => paused.forEach((list) => list.forEach((a) => a.play())));
}
