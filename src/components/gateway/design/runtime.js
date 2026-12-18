// What the page's scripts share: the page root, a translator, and everything they start (listeners,
// timers, frames, elements they add), so that stopping the page's scripts undoes all of it.

/**
 * @param {HTMLElement} root the page's root element (.gw)
 * @param {(english: string) => string} t the page's language: English text in, the page's text out
 */
export function createRuntime(root, t) {
  const abort = new AbortController();
  const timers = new Set();
  const frames = new Set();
  const added = [];
  const undo = [];
  /** @type {{ stopped: boolean }} */
  const status = { stopped: false };

  const watchers = new Set();
  /** Observers that disconnect when the scripts stop. */
  const track = (Base) =>
    class extends Base {
      constructor(...args) {
        super(...args);
        watchers.add(this);
      }
    };

  const rt = {
    root,
    t,
    status,
    signal: abort.signal,
    observers: { IntersectionObserver: track(IntersectionObserver), MutationObserver: track(MutationObserver), ResizeObserver: track(ResizeObserver) },
    /**
     * Hands between the scripts: how far the phone has read (read, head), the functions that redraw the
     * scroll-linked parts for the current scroll position (flyFrame, zoomFrame, ipvFrame; the stepper
     * calls them in the same frame it scrolls), prTo (shows a product card) and stepTo (the stepper's
     * "go to this stop").
     */
    shared: {
      read: 0,
      head: 0,
      readMs: 3900,
      ipvFrame: /** @type {null | (() => void)} */ (null),
      flyFrame: /** @type {null | (() => void)} */ (null),
      zoomFrame: /** @type {null | (() => void)} */ (null),
      prTo: /** @type {null | ((i: number) => void)} */ (null),
      stepTo: /** @type {null | ((target: string | number) => void)} */ (null),
    },
    on(target, type, handler, options) {
      target.addEventListener(type, handler, { ...(typeof options === "object" ? options : { capture: options }), signal: abort.signal });
    },
    later(fn, ms) {
      const id = setTimeout(() => {
        timers.delete(id);
        if (!status.stopped) fn();
      }, ms);
      timers.add(id);
      return id;
    },
    every(fn, ms) {
      const id = setInterval(() => !status.stopped && fn(), ms);
      timers.add(id);
      return id;
    },
    raf(fn) {
      const id = requestAnimationFrame((now) => {
        frames.delete(id);
        if (!status.stopped) fn(now);
      });
      frames.add(id);
      return id;
    },
    /** Puts an element on the page; it comes off again when the scripts stop. */
    add(el, parent = root) {
      parent.appendChild(el);
      added.push(el);
      return el;
    },
    /** Runs when the scripts stop. */
    onStop(fn) {
      undo.push(fn);
    },
    stop() {
      status.stopped = true;
      abort.abort();
      timers.forEach((id) => {
        clearTimeout(id);
        clearInterval(id);
      });
      frames.forEach((id) => cancelAnimationFrame(id));
      watchers.forEach((w) => w.disconnect());
      undo.reverse().forEach((fn) => fn());
      added.forEach((el) => el.remove());
    },
  };
  return rt;
}

/** Whether the visitor asked for less motion, or the layout is the stacked, phone one. */
export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const stacked = () => matchMedia("(max-width:980px),(prefers-reduced-motion:reduce)").matches;
export const seg = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
/** A gentler start and stop than easeInOut, for the page gliding by itself: a lower top speed. */
export const easeGlide = (t) => (1 - Math.cos(Math.PI * t)) / 2;
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const $ = (id) => document.getElementById(id);
