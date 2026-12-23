import { $, easeInOut, seg, stacked } from "./runtime";

// The story under the hero: the hero's cards fly into a phone as the page scrolls down to it, the
// phone reads them (the orb) and the headline comes out beside it. The phone is one screen tall;
// there is no zoom into it, and the products follow it in the page. On a phone the hero's photo
// prints follow the scroll into the phone instead. From the design prototype's scripts. The
// scroll-linked parts follow the scroll position, so they play backwards on the way back up.

/** @param {ReturnType<import("./runtime").createRuntime>} rt */
export function startIntoPhone(rt) {
  const sec = $("intoPhone");
  if (!sec || !$("ipPhone") || !$("ipv")) return;
  const { shared: S, root } = rt;
  // One screen on a wide screen, so there is no scrolling "through" the phone: at least 1.
  const range = () => Math.max(1, sec.offsetHeight - innerHeight - innerHeight * (+sec.dataset.z || 0));

  startReading(rt, sec, S, range);
  startFlyIn(rt, sec, S, range);
  startPhoneFlow(rt, sec, S);
  startProductsPop(rt, $("products"));
  startProductsLinks(rt, S);
  startCopyReveal(rt, root);
}

// ---- the hero's cards get sucked into the phone, then the headline comes out beside it ----
// How far the page has scrolled from the hero to the phone is how far the cards have flown, so
// scrolling back up flies them out again. Once the phone is reached, the reading and the
// headline play on their own clock.
function startFlyIn(rt, sec, S, range) {
  const ids = ["cChat", "cDocs", "cTime", "cP1", "cP2"];
  const TWIST = { cChat: -14, cDocs: 10, cTime: 16, cP1: -20, cP2: 22 };
  const fly = {}, base = {};
  let last = "", flying = false, done = false, drawn = "";
  let introT = 0, introOn = false;
  const off = stacked;
  const e = easeInOut;

  function intro() {
    introOn = true;
    const s0 = performance.now() + 350, run = ++introT; // a short beat with the orb alone
    const go = (now) => {
      if (run !== introT) return;
      const t = Math.max(0, now - s0);
      S.read = Math.min(1, t / (S.readMs || 3900));
      S.head = Math.min(1, Math.max(0, t / 750));
      S.ipvFrame && S.ipvFrame();
      frame(true);
      if (S.head < 1 || S.read < 1) rt.raf(go);
    };
    rt.raf(go);
  }
  function sync() {
    const h = ids.map((i) => $(i).innerHTML).join("");
    if (h === last) return;
    last = h;
    $("ipScr").innerHTML = `<div>${$("cChat").innerHTML}</div><div class="ipx-time">${$("cTime").innerHTML}</div>`;
    ids.forEach((i) => {
      const o = $(i);
      let c = fly[i];
      if (!c) { c = document.createElement("div"); rt.add(c); fly[i] = c; }
      c.className = o.className + " ipfly";
      c.removeAttribute("id");
      c.innerHTML = o.innerHTML;
      c.style.width = o.offsetWidth + "px";
      c.style.display = flying ? "" : "none";
    });
  }
  function setFlying(on) {
    if (on === flying) return;
    if (on) sync();
    flying = on;
    ids.forEach((i) => {
      $(i).style.visibility = on ? "hidden" : "";
      if (fly[i]) fly[i].style.display = on ? "" : "none";
    });
  }
  rt.onStop(() => ids.forEach((i) => ($(i).style.visibility = "")));

  function frame(force) {
    if (!last) sync();
    if (off()) { drawn = ""; setFlying(false); return; }
    const y = scrollY;
    const key = `${y}|${S.head || 0}|${innerWidth}|${innerHeight}`;
    if (force !== true && key === drawn) return;
    drawn = key;
    const rg = range();
    const endY = sec.offsetTop + rg * 0.3; // the phone in place, just before it starts reading
    // the phone starts reading once it is reached; only the way back to the top takes the reading back
    if (!done && !introOn && y >= endY - 10) { done = true; intro(); }
    if (y <= 6 && done) { done = false; introOn = false; introT++; S.read = 0; S.head = 0; S.ipvFrame && S.ipvFrame(); }
    const t = seg(y, 30, endY - 4);
    // where the cards sit while the hero is still on screen: the flight starts from there
    if (t === 0) ids.forEach((i) => {
      const r = $(i).getBoundingClientRect();
      base[i] = [r.left + r.width / 2, r.top + r.height / 2 + y - 30];
    });
    const ph = $("ipPhone").getBoundingClientRect();
    const pcx = ph.left + ph.width / 2, pcy = ph.top + ph.height / 2;
    setFlying(t > 0 && t < 0.98);
    if (t > 0 && t < 0.98) {
      const ee = Math.pow(t, 1.7); // ease-in: slow start, then sucked in fast
      ids.forEach((i) => {
        const o = $(i), c = fly[i], w = o.offsetWidth, h = o.offsetHeight;
        if (!base[i]) return;
        const [bx, by] = base[i], cx = bx + (pcx - bx) * ee, cy = by + (pcy - by) * ee;
        const sc = 1 - 0.9 * ee, sx = sc * (1 - 0.12 * Math.sin(Math.PI * ee)), rot = TWIST[i] * Math.sin(Math.PI * ee * 0.9);
        c.style.transform = `translate(${cx - w / 2}px,${cy - h / 2}px) rotate(${rot}deg) scale(${sx},${sc})`;
      });
    }
    // the phone gulps as the cards land, then fills with the case
    const g = seg(t, 0.82, 1), f = seg(y, endY - 40, endY + innerHeight * 0.25);
    $("ipPhone").style.transform = `scale(${1 + 0.045 * Math.sin(Math.PI * g)})`;
    $("ipScr").style.opacity = f;
    // the headline pops out from the phone
    const p = Math.min(1, Math.max(0, (y - sec.offsetTop) / rg));
    const Hd = S.head || 0;
    const l = Math.max(e(seg(p, 0.5, 0.68)), e(seg(Hd, 0, 0.7)));
    const rr = Math.max(e(seg(p, 0.56, 0.76)), e(seg(Hd, 0.25, 1)));
    const L = sec.querySelector(".ip-l"), R = sec.querySelector(".ip-r");
    L.style.opacity = l;
    L.style.transform = `translateX(${140 * (1 - l)}px) scale(${0.8 + 0.2 * l})`;
    R.style.opacity = rr;
    R.style.transform = `translateX(${-140 * (1 - rr)}px) scale(${0.8 + 0.2 * rr})`;
  }
  let raf = 0;
  rt.on(window, "scroll", () => { if (!raf) raf = rt.raf(() => { raf = 0; frame(); }); }, { passive: true });
  rt.on(window, "resize", () => frame(true));
  rt.every(() => flying && sync(), 500); // keep the copies in step if the hero swaps case mid-flight
  rt.later(() => frame(true), 600);
  S.flyFrame = frame;
  rt.onStop(() => (S.flyFrame = null));
}

// ---- the phone's screen: "Reading your records", then the dots settle into the case map ----
function startReading(rt, sec, S, range) {
  const v = $("ipv");
  const read = v.querySelector(".ipv-read"), map = v.querySelector(".ipv-map"), orb = v.querySelector(".ipv-orb"), N = $("ipvN");
  const card = v.querySelector(".ipv-c"), leg = v.querySelector(".ipv-leg");
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  // The same six sources, colours, paths and timing as the Case Map's "Reading your case" intro, scaled to the phone's orb.
  const SRC = [["M4 6h16v12H4zM4 7l8 6 8-6", "#b3261e", -330, -180], ["M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.3A8 8 0 1 1 21 12z", "#1f6b42", 320, -200], ["M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4", "#1e4f9a", -360, 120], ["M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18", "#8a6200", 360, 140], ["M3 7h7l2 2h9v10H3z", "#5e6f72", -120, -300], ["M6 3h9l4 4v14H6zM9 12h7M9 16h7", "#252525", 140, 290]];
  const K = 0.42, DUR = 2600, GAP = 260, TOTAL = DUR + GAP * (SRC.length - 1);
  const bubbles = SRC.map(([d, c, dx, dy], i) => {
    const b = document.createElement("span");
    b.className = "ipv-b";
    b.style.color = c;
    b.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
    rt.add(b, read);
    return { b, dx: dx * K, dy: dy * K, d: i * GAP };
  });
  const bez = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // close to cubic-bezier(.5,0,.3,1)
  S.readMs = TOTAL;
  const GROUPS = [["January", 6], ["March", 14], ["April", 12], ["May", 10]], CEN = [[72, 165], [206, 165], [72, 325], [206, 325]];
  const hex = [];
  for (let q = -4; q <= 4; q++) for (let r = -4; r <= 4; r++) hex.push([12 * (q + r / 2), 12 * r * 0.866]);
  hex.sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2);
  const dots = [];
  let k = 0;
  const labels = [];
  GROUPS.forEach(([name, n], g) => {
    const [cx, cy] = CEN[g];
    let rad = 0;
    for (let j = 0; j < n; j++) {
      const [hx, hy] = hex[j];
      rad = Math.max(rad, Math.hypot(hx, hy));
      const d = document.createElement("span");
      d.className = "ipv-d" + (g === 3 && j % 4 === 1 ? " n" : g === 2 && j === 3 ? " k" : g === 3 && j === n - 1 ? " m" : g === 1 && j === 5 ? " n" : "");
      rt.add(d, map);
      const ang = k * 2.399, rr = 10 + ((k * 37) % 60);
      dots.push({ d, tx: cx + hx, ty: cy + hy, bx: 139 + Math.cos(ang) * rr, by: 200 + Math.sin(ang) * rr, s: ((k % 9) / 9) * 0.35 });
      k++;
    }
    const l = document.createElement("span");
    l.className = "ipv-l";
    l.innerHTML = `${rt.t(name)}<i>${n}</i>`;
    l.style.left = cx + "px";
    l.style.top = cy - rad - 17 + "px";
    rt.add(l, map);
    labels.push(l);
  });
  let drawn = "";
  function frame(force) {
    const key = `${scrollY}|${S.read || 0}|${innerWidth}|${innerHeight}`;
    if (force !== true && key === drawn) return;
    drawn = key;
    const p = stacked() ? 1 : Math.min(1, Math.max(0, (scrollY - sec.offsetTop) / range()));
    const vr = v.getBoundingClientRect(), o = orb.getBoundingClientRect();
    const Z = vr.width / (v.offsetWidth || vr.width) || 1;
    const ox = (o.left - vr.left + o.width / 2) / Z, oy = (o.top - vr.top + o.height / 2) / Z; // undo the phone's zoom on small screens
    const R = S.read || 0; // timed after the fly-in, not by scroll
    const T = R * TOTAL;
    bubbles.forEach((x) => {
      const tt = Math.min(1, Math.max(0, (T - x.d) / DUR));
      let f, sc, op;
      if (tt < 0.75) { const e = bez(tt / 0.75); f = 1 - 0.85 * e; sc = 1 - 0.2 * e; op = Math.min(1, tt / 0.18); }
      else { const e = bez((tt - 0.75) / 0.25); f = 0.15 * (1 - e); sc = 0.8 - 0.5 * e; op = 1 - e; }
      if (R <= 0) op = 0;
      x.b.style.transform = `translate(${ox + x.dx * f}px,${oy + x.dy * f}px) scale(${sc})`;
      x.b.style.opacity = op;
    });
    N.textContent = Math.round(42 * R);
    const sw = matchMedia("(prefers-reduced-motion:reduce)").matches ? seg(p, 0.5, 0.56) : 0; // the phone stays on the orb
    read.style.opacity = 1 - sw;
    map.style.opacity = sw;
    const m = seg(p, 0.52, 0.64);
    dots.forEach((x) => {
      const t = ease(seg(m, x.s, x.s + 0.65));
      x.d.style.transform = `translate(${x.bx + (x.tx - x.bx) * t}px,${x.by + (x.ty - x.by) * t}px)`;
    });
    const lb = seg(p, 0.6, 0.65);
    labels.forEach((l) => (l.style.opacity = lb));
    leg.style.opacity = lb;
    const c = seg(p, 0.66, 0.71);
    card.style.opacity = c;
    card.style.transform = `translateY(${10 * (1 - c)}px)`;
  }
  let raf = 0;
  rt.on(window, "scroll", () => { if (!raf) raf = rt.raf(() => { raf = 0; frame(); }); }, { passive: true });
  rt.on(window, "resize", () => frame(true));
  S.ipvFrame = () => frame();
  rt.onStop(() => (S.ipvFrame = null));
  frame(true);
  rt.later(() => frame(true), 700);
}

// ---- phones: the hero's photo prints follow the scroll into the phone (and come back out when scrolling up), then the icons go into the orb ----
function startPhoneFlow(rt, sec, S) {
  const scr = $("ipv");
  const small = () => matchMedia("(max-width:980px)").matches, rm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  let t = 0, playing = false, flown = false, hid = null;
  const startRead = (run, delay) => {
    playing = true;
    const s0 = performance.now() + delay;
    rt.later(() => { if (run === t) sec.classList.add("hd"); }, delay);
    const go = (now) => {
      if (run !== t) return;
      const k = Math.max(0, now - s0);
      S.read = Math.min(1, k / (S.readMs || 3900));
      S.head = Math.min(1, k / 750);
      S.ipvFrame && S.ipvFrame();
      if (S.read < 1) rt.raf(go);
      else playing = false;
    };
    rt.raf(go);
  };
  // The hero's own photo prints are lifted out (styled copies at the same spot) and follow the scroll into the phone.
  let clones = null;
  // They hang off the hero's right edge at first, which must not make the page wider.
  const layer = document.createElement("div");
  layer.style.cssText = "position:absolute;left:0;top:0;width:100%;height:0;overflow-x:clip;overflow-y:visible;pointer-events:none";
  rt.add(layer, document.body);
  const copyStyle = (a, b) => {
    const cs = getComputedStyle(a);
    for (const p of cs) b.style.setProperty(p, cs.getPropertyValue(p));
    [...a.children].forEach((c, i) => b.children[i] && copyStyle(c, b.children[i]));
  };
  const make = () => {
    const src = $("cP1");
    if (!src) return;
    const prs = [...src.querySelectorAll(".pr")].filter((p) => p.offsetWidth).slice(0, 3);
    if (!prs.length) return;
    const Y = scrollY, s = scr.getBoundingClientRect(), tx = s.left + s.width / 2, ty = s.top + Y + s.height * 0.42, z = parseFloat(getComputedStyle(src).zoom) || 1;
    clones = prs.map((pr, k) => {
      const r = pr.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2 + Y, c = pr.cloneNode(true);
      copyStyle(pr, c);
      const w = pr.offsetWidth, h = pr.offsetHeight, ps = getComputedStyle(pr);
      const tail = `${ps.rotate && ps.rotate !== "none" ? `rotate(${ps.rotate})` : ""} ${ps.scale && ps.scale !== "none" ? `scale(${ps.scale})` : ""} ${ps.transform && ps.transform !== "none" ? ps.transform : ""}`;
      Object.entries({ position: "absolute", left: cx / z - w / 2 + "px", top: cy / z - h / 2 + "px", right: "auto", bottom: "auto", margin: "0", zoom: z, "z-index": 63 - k, translate: "none", rotate: "none", scale: "none", "transform-origin": "50% 50%", transition: "none", animation: "none", "pointer-events": "none", visibility: "visible", opacity: "1", "will-change": "transform,opacity" }).forEach(([a, val]) => c.style.setProperty(a, val, "important"));
      layer.appendChild(c);
      return { c, dx: (tx - cx) / z, dy: (ty - cy) / z, tail };
    });
    src.style.visibility = "hidden";
    hid = src;
  };
  const kill = () => {
    if (clones) { clones.forEach((x) => x.c.remove()); clones = null; }
    if (hid) { hid.style.visibility = ""; hid = null; }
  };
  let scrubP = 0;
  const scrub = (y) => {
    const y1 = Math.max(80, sec.getBoundingClientRect().top + y - innerHeight * 0.12);
    const p = Math.min(1, Math.max(0, (y - 8) / (y1 - 8)));
    scrubP = p;
    if (p <= 0) { kill(); return; }
    if (!clones) make();
    if (!clones) return;
    clones.forEach((x, k) => {
      const q = Math.min(1, Math.max(0, (p - k * 0.1) / 0.8)), e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
      x.c.style.transform = `translate(${(x.dx * e).toFixed(1)}px,${(x.dy * e - 36 * Math.sin(Math.PI * e)).toFixed(1)}px) ${e < 0.5 ? x.tail : ""} scale(${(1 - 0.84 * e).toFixed(3)})`;
      x.c.style.opacity = q >= 1 ? 0 : (1 - 0.75 * Math.max(0, (e - 0.6) / 0.4)).toFixed(2);
    });
  };
  const reset = () => {
    t++;
    sec.classList.remove("hd");
    playing = false;
    flown = false;
    S.read = 0;
    S.head = 0;
    S.ipvFrame && S.ipvFrame();
  };
  rt.onStop(() => { sec.classList.remove("hd"); kill(); });
  const check = () => {
    if (!small()) { if (clones) kill(); return; }
    if (rm()) {
      sec.classList.add("hd");
      if (!(S.read >= 1)) { S.read = 1; S.head = 1; S.ipvFrame && S.ipvFrame(); }
      return;
    }
    const y = scrollY;
    const b = scr.getBoundingClientRect();
    scrub(y);
    if (clones && scrubP >= 1 && !playing && !flown && !(S.read > 0)) { flown = true; startRead(++t, 120); }
    else if (y <= 6 && (flown || S.read > 0)) reset();
    else if (b.top > innerHeight && (S.read > 0 || playing) && y > 6) reset(); // scrolled back up past the phone
  };
  rt.on(window, "scroll", check, { passive: true });
  // The prints' way was measured at the old width. A height change is only the browser's own bar.
  let width = innerWidth;
  rt.on(window, "resize", () => {
    if (innerWidth !== width) { width = innerWidth; kill(); }
    check();
  });
  rt.later(check, 400);
}

// ---- the product cards pop in as they come into view ----
function startProductsPop(rt, p) {
  if (!p) return;
  const chk = () => {
    const b = p.getBoundingClientRect();
    if (b.top < innerHeight * 0.75 && b.bottom > 0) {
      if (!p.classList.contains("prpop")) p.classList.add("prpop");
      removeEventListener("scroll", chk);
    }
  };
  rt.on(window, "scroll", chk, { passive: true });
  rt.later(chk, 400);
}

// ---- links that ask for the products ("Get started") ----
// They open the card they name and take the page to the products.
function startProductsLinks(rt, S) {
  const off = stacked;
  rt.on(document, "click", (ev) => {
    const btn = ev.target.closest && ev.target.closest('[data-go="products"]');
    if (!btn || !rt.root.contains(btn)) return;
    ev.preventDefault();
    const card = btn.dataset.pr != null ? document.querySelectorAll("#products .pr-card")[+btn.dataset.pr] : null;
    if (card) card.click();
    if (off() && card && S.prTo) S.prTo(+btn.dataset.pr);
    if (!off()) {
      S.read = Math.max(S.read || 0, 1); // straight to the products: the phone has already "read"
      S.head = 1;
    }
    const y = $("products").getBoundingClientRect().top + scrollY - (off() ? 40 : 0);
    if (S.stepTo) S.stepTo(y);
    else scrollTo({ top: y, behavior: "smooth" });
  });
}

// ---- every piece of copy slides up as it comes into view (desktop and phone) ----
function startCopyReveal(rt, root) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const SKIP = ".nav,.ip-l,.ip-r,.ipv,#ipPhone,.cz-read,.cz-top,.pp,.pp-scr,.pr-media,.lt-wall,.mons,.glass-stage,#cP1,.pflyset,[data-t],.ask,.pm-orb,svg";
  const els = [...root.querySelectorAll("main h1,main h2,main h3,main h4,main p,main li,main .btn,main .pr-strip,main .hlaw,main .pr-pill,main .pb-btn,main .cases")].filter((e) => !e.closest(SKIP) && e.textContent.trim() && !e.parentElement.closest(".su"));
  const sib = new Map();
  els.forEach((e) => {
    const p = e.parentElement, n = sib.get(p) || 0;
    sib.set(p, n + 1);
    e.classList.add("su");
    e.style.setProperty("--sud", Math.min(n, 6) * 110 + "ms");
  });
  rt.onStop(() => els.forEach((e) => { e.classList.remove("su", "su-in"); e.style.removeProperty("--sud"); }));
  const show = (e) => e.classList.add("su-in");
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { show(x.target); io.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((e) => io.observe(e));
  rt.onStop(() => io.disconnect());
  const chk = () => {
    const h = innerHeight * 0.94;
    els.forEach((e) => {
      if (e.classList.contains("su-in")) return;
      const b = e.getBoundingClientRect();
      if (b.top < h && b.bottom > 0 && b.width) show(e);
    });
  };
  // after the scrolling stops, so a fast scroll doesn't measure every line on every frame
  let settle = 0;
  rt.on(window, "scroll", () => { clearTimeout(settle); settle = rt.later(chk, 180); }, { passive: true });
  rt.on(window, "resize", chk);
  rt.later(chk, 60);
  rt.every(chk, 700);
}
