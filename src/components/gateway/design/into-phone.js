import { $, easeInOut, seg, stacked } from "./runtime";

// The scroll story under the hero: the hero's cards fly into a phone, the phone reads them (the
// orb), the view zooms into the phone and the product cards are dealt out of the orb. On a phone
// the same story plays without the zoom. From the design prototype's scripts. Everything here
// follows the scroll position (the stepper, ./stepper.js, does the scrolling), so it plays
// backwards when the visitor steps back up.

/** @param {ReturnType<import("./runtime").createRuntime>} rt */
export function startIntoPhone(rt) {
  const sec = $("intoPhone");
  if (!sec || !$("ipPhone") || !$("ipv") || !$("cz")) return;
  const { shared: S, root } = rt;
  const z = () => +sec.dataset.z || 0;
  const range = () => sec.offsetHeight - innerHeight - innerHeight * z();

  startReading(rt, sec, S);
  startFlyIn(rt, sec, S, range);
  startPhoneFlow(rt, sec, S);
  const prod = startZoom(rt, sec, range);
  startProductsPop(rt, prod);
  startProductsLinks(rt, S);
  startCopyReveal(rt, root);
}

// ---- the hero's cards get sucked into the phone, then the headline comes out beside it ----
// How far the page has scrolled from the hero to the pinned phone is how far the cards have flown,
// so stepping back up flies them out again.
function startFlyIn(rt, sec, S, range) {
  const ids = ["cChat", "cDocs", "cTime", "cP1", "cP2"];
  const TWIST = { cChat: -14, cDocs: 10, cTime: 16, cP1: -20, cP2: 22 };
  const fly = {}, base = {};
  let last = "", flying = false, done = false, captured = false, drawn = "";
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
      frame();
      if (S.head < 1 || S.read < 1) rt.raf(go);
    };
    rt.raf(go);
  }
  // where the cards are while the hero is still on screen: the flight starts from there
  function capture() {
    ids.forEach((i) => {
      const r = $(i).getBoundingClientRect();
      base[i] = [r.left + r.width / 2, r.top + r.height / 2];
    });
    captured = true;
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
    flying = on;
    ids.forEach((i) => {
      $(i).style.visibility = on ? "hidden" : "";
      if (fly[i]) fly[i].style.display = on ? "" : "none";
    });
  }
  rt.onStop(() => ids.forEach((i) => ($(i).style.visibility = "")));

  function frame(force) {
    sync();
    if (off()) { drawn = ""; setFlying(false); return; }
    const y = scrollY;
    const key = `${y}|${S.head || 0}|${innerWidth}|${innerHeight}`;
    if (force !== true && key === drawn) return;
    drawn = key;
    const rg = range();
    const endY = sec.offsetTop + rg * 0.3; // phone pinned, just before it starts reading
    if (y <= 6) capture();
    // the phone starts reading once it is pinned; stepping back up takes the reading back
    if (!done && !introOn && y >= endY - 10) { done = true; if (!(S.read >= 1)) intro(); }
    if (done && y < endY - 10) { done = false; introOn = false; introT++; S.read = 0; S.head = 0; S.ipvFrame && S.ipvFrame(); }
    const t = captured ? seg(y, 0, endY) : y >= endY ? 1 : 0;
    const ph = $("ipPhone").getBoundingClientRect();
    const pcx = ph.left + ph.width / 2, pcy = ph.top + ph.height / 2;
    setFlying(t > 0 && t < 1);
    if (t > 0 && t < 1) {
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
function startReading(rt, sec, S) {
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
    const rg = sec.offsetHeight - innerHeight - innerHeight * (+sec.dataset.z || 0);
    const p = stacked() ? 1 : Math.min(1, Math.max(0, (scrollY - sec.offsetTop) / rg));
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

// ---- phones: the hero's photo prints fly into the phone on the first scroll, then the icons go into the orb ----
function startPhoneFlow(rt, sec, S) {
  const scr = $("ipv");
  const small = () => matchMedia("(max-width:980px)").matches, rm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  let t = 0, playing = false, flown = false, lastY = scrollY, hid = null;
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
  // fallback (arrived without the hero flight): prints drop in from the top
  const dropIn = () => {
    const imgs = [...document.querySelectorAll("#cP1 img")].slice(0, 3);
    const s = scr.getBoundingClientRect();
    const tx = s.left + s.width / 2, ty = s.top + s.height * 0.42;
    imgs.forEach((im, k) => {
      const d = document.createElement("div");
      d.className = "pfly";
      d.innerHTML = '<img alt="" src="' + im.currentSrc + '">';
      const sx = innerWidth * (0.22 + 0.28 * k), sy = -30 + 40 * (k % 2), rot = [-9, 6, -4][k];
      d.style.left = sx - 55 + "px";
      d.style.top = sy - 68 + "px";
      rt.add(d);
      const a = d.animate([{ transform: `rotate(${rot}deg)`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${tx - sx}px,${ty - sy}px) scale(.22)`, opacity: 0.15 }], { duration: 950, delay: k * 140, easing: "cubic-bezier(.55,0,.35,1)", fill: "both" });
      a.onfinish = () => d.remove();
      rt.later(() => d.remove(), 2200);
    });
  };
  // the real prints leave the hero and fly into the phone while the stepper takes the page down to it
  const fly = () => {
    const src = $("cP1");
    if (!src) return false;
    const r = src.getBoundingClientRect();
    if (r.bottom < 0 || r.width < 10) return false;
    const z = parseFloat(getComputedStyle(src).zoom) || 1, y0 = scrollY, endY = sec.offsetTop, D = endY - y0;
    const s = scr.getBoundingClientRect(), tx = s.left + s.width / 2, ty = s.top - D + s.height * 0.42;
    const prs = [...src.querySelectorAll(".pr")];
    const n = prs.length || 1;
    // one copy per print, each showing only its own print, so they leave one after another
    prs.forEach((pr, k) => {
      const c = src.cloneNode(true);
      c.removeAttribute("id");
      c.classList.add("pflyset");
      [...c.querySelectorAll(".pr")].forEach((q, m) => { if (m !== k) q.style.visibility = "hidden"; });
      Object.entries({ position: "fixed", left: r.left / z + "px", top: r.top / z + "px", width: r.width / z + "px", height: r.height / z + "px", right: "auto", bottom: "auto", margin: "0", zoom: z, "z-index": 60 + n - k, opacity: 1, translate: "none", "pointer-events": "none", visibility: "visible" }).forEach(([a, val]) => c.style.setProperty(a, val, "important"));
      const pb = pr.getBoundingClientRect(), px = pb.left + pb.width / 2, py = pb.top + pb.height / 2;
      c.style.transformOrigin = (px - r.left) / z + "px " + (py - r.top) / z + "px";
      rt.add(c);
      const a = c.animate([{ transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 }, { transform: `translate(${((tx - px) / z) * 0.35}px,${((ty - py) / z) * 0.2 - 40}px) scale(.85) rotate(${k % 2 ? 6 : -6}deg)`, opacity: 1, offset: 0.35 }, { transform: `translate(${(tx - px) / z}px,${(ty - py) / z}px) scale(.14) rotate(0deg)`, opacity: 0.1 }], { duration: 900, delay: k * 260, easing: "cubic-bezier(.45,0,.35,1)", fill: "both" });
      a.onfinish = () => c.remove();
      rt.later(() => c.remove(), 900 + k * 260 + 1200);
    });
    src.style.visibility = "hidden";
    hid = src;
    return true;
  };
  const reset = () => {
    t++;
    sec.classList.remove("hd");
    playing = false;
    flown = false;
    S.read = 0;
    S.head = 0;
    S.ipvFrame && S.ipvFrame();
    if (hid) { hid.style.visibility = ""; hid = null; }
  };
  rt.onStop(() => { sec.classList.remove("hd"); if (hid) hid.style.visibility = ""; });
  const check = () => {
    if (!small()) return;
    if (rm()) {
      sec.classList.add("hd");
      if (!(S.read >= 1)) { S.read = 1; S.head = 1; S.ipvFrame && S.ipvFrame(); }
      return;
    }
    const y = scrollY;
    if (!flown && y > lastY && y > 6 && y < sec.offsetTop - 40 && !(S.read > 0)) {
      if (fly()) { flown = true; startRead(++t, 1700); lastY = y; return; }
    }
    const b = scr.getBoundingClientRect(), vis = b.top < innerHeight * 0.7 && b.bottom > innerHeight * 0.3;
    if (vis && !playing && !flown && !(S.read > 0)) { flown = true; dropIn(); startRead(++t, 1250); }
    else if (y <= 6 && (flown || S.read > 0)) reset();
    else if (b.top > innerHeight && y < lastY && (S.read > 0 || playing) && y > 6) reset(); // stepping back up past the phone
    lastY = y;
  };
  rt.on(window, "scroll", check, { passive: true });
  rt.on(window, "resize", check);
  rt.later(check, 400);
}

// ---- zoom into her phone: the cards are dealt out of the orb, people first, then the Legal Terminal ----
function startZoom(rt, sec, range0Fn) {
  const cz = $("cz"), prod = $("products");
  const ph = $("ipPhone"), scr = ph.querySelector(".ip-screen"), inn = cz.querySelector(".cz-in"), ipv = $("ipv");
  const L = sec.querySelector(".ip-l"), R = sec.querySelector(".ip-r"), rd = cz.querySelector(".cz-read"), orb = cz.querySelector(".cz-orb");
  const txt = [...rd.querySelectorAll("h4,p")];
  const off = stacked;
  const ease = easeInOut;
  // three small orbs that travel to the cards
  const mini = [0, 1, 2].map(() => {
    const o = document.createElement("div");
    o.className = "cz-o";
    rt.add(o, cz);
    return o;
  });
  // the products row lives inside the stage on wide screens, in the page flow otherwise
  const home = document.createComment("products");
  if (prod) prod.parentNode.insertBefore(home, prod);
  let staged = false;
  function stage(on) {
    if (!prod || on === staged) return;
    staged = on;
    if (on) { cz.appendChild(prod); prod.classList.add("staged", "prpop"); }
    else {
      home.parentNode?.insertBefore(prod, home.nextSibling);
      prod.classList.remove("staged");
      delete prod.dataset.lock;
      prod.querySelectorAll(".pr-card,.pr-panel").forEach((x) => { x.style.clipPath = ""; x.style.opacity = ""; x.style.transform = ""; x.style.filter = ""; x.style.willChange = ""; });
      mini.forEach((o) => (o.style.opacity = 0));
    }
  }
  rt.onStop(() => { stage(false); home.remove(); ph.style.scale = ""; });
  // The glide draws a frame itself, then the scroll event asks for the same one: draw it once.
  let drawn = "";
  function frame(force) {
    if (off()) { drawn = ""; stage(false); cz.style.visibility = "hidden"; ph.style.scale = ""; ipv.style.visibility = ""; return; }
    const at = `${scrollY}|${innerWidth}|${innerHeight}`;
    if (force !== true && at === drawn) return;
    drawn = at;
    stage(true);
    const Z = innerHeight * (+sec.dataset.z || 0), range0 = sec.offsetHeight - innerHeight - Z;
    const z = seg(scrollY - sec.offsetTop - range0, 0, Z);
    // 1) the whole phone scales up until its screen fills the window
    const a = seg(z, 0, 0.3), e = ease(a);
    const S = Math.max(innerWidth / scr.offsetWidth, innerHeight / scr.offsetHeight) * 1.06;
    ph.style.scale = String(1 + (S - 1) * e);
    const h = 1 - seg(a, 0, 0.4);
    if (z > 0) { L.style.opacity = Math.min(+L.style.opacity || 1, h); R.style.opacity = Math.min(+R.style.opacity || 1, h); }
    const st = sec.querySelector(".ip-stage").getBoundingClientRect(), s = scr.getBoundingClientRect();
    const t = Math.max(0, s.top - st.top), l = Math.max(0, s.left - st.left), b = Math.max(0, st.bottom - s.bottom), r = Math.max(0, st.right - s.right), rad = 40 * (1 + (S - 1) * e);
    cz.style.visibility = z > 0 ? "visible" : "hidden";
    ipv.style.visibility = z > 0.02 ? "hidden" : "";
    cz.style.clipPath = `inset(${t}px ${r}px ${b}px ${l}px round ${rad}px)`;
    inn.style.transform = `scale(${0.5 + 0.5 * e})`;
    // 2) the orb gathers itself, the words fade, the page turns light
    const g = ease(seg(z, 0.33, 0.42));
    orb.style.transform = `scale(${1 - 0.6 * g})`;
    txt.forEach((x) => { x.style.opacity = String(1 - seg(z, 0.32, 0.4)); x.style.transform = `translateY(${24 * seg(z, 0.32, 0.4)}px)`; });
    rd.style.setProperty("--fade", String(seg(z, 0.44, 0.6)));
    const ob = orb.getBoundingClientRect(), ox = ob.left - st.left + ob.width / 2, oy = ob.top - st.top + ob.height / 2, osz = ob.width;
    const split = z >= 0.42;
    orb.style.opacity = split ? 0 : 1;
    // 3) the cards are dealt out of the orb, small and blurred, growing into place (people first, lawyers second)
    const cards = [...prod.querySelectorAll(".pr-card")], panel = prod.querySelector(".pr-panel");
    panel.style.opacity = String(seg(z, 0.41, 0.46));
    prod.querySelectorAll(".pr-head,.pr-strip").forEach((x) => (x.style.opacity = String(seg(z, 0.55, 0.66))));
    const waves = [[0.46, 0.64], [0.42, 0.6], [0.6, 0.78]]; // Case Map (middle) comes out first
    cards.forEach((c, i) => {
      const [w0, w1] = waves[i] || waves[2];
      c.style.transform = "";
      c.style.clipPath = "none";
      const cr = c.getBoundingClientRect(), cx = cr.left - st.left + cr.width / 2, cy = cr.top - st.top + cr.height / 2;
      const k = ease(seg(z, w0, w1)), sc = 0.1 + 0.9 * k, rot = (1 - k) * (i === 2 ? 10 : i ? -7 : 5);
      c.style.transform = k >= 1 ? "" : `translate(${(ox - cx) * (1 - k)}px,${(oy - cy) * (1 - k)}px) scale(${sc}) rotate(${rot}deg)`;
      c.style.filter = k >= 1 ? "" : `blur(${(1 - k) * 14}px)`;
      c.style.opacity = String(seg(z, w0, w0 + 0.05));
      c.style.transition = z < 0.82 ? "none" : "";
      // while a card is being dealt it moves as one picture, on its own layer, instead of being redrawn each frame
      c.style.willChange = z < 0.82 && z > 0.4 ? "transform, opacity, filter" : "";
    });
    // 4) the orb stays at the centre while they deal, then shrinks into the open card's icon
    const ic = prod.querySelector(".pr-card.on .pb-lab i"), o = mini[0];
    mini[1].style.opacity = mini[2].style.opacity = 0;
    if (o) {
      o.style.zIndex = 30;
      const m = ease(seg(z, 0.58, 0.76)), o0 = osz * (1 - 0.4 * ease(seg(z, 0.42, 0.58)));
      let tx = ox, ty = oy, tsz = 32;
      if (ic) { const rr = ic.getBoundingClientRect(); tx = rr.left - st.left + rr.width / 2; ty = rr.top - st.top + rr.height / 2; tsz = rr.width; }
      const sz = o0 + (tsz - o0) * m;
      o.style.width = o.style.height = sz + "px";
      o.style.borderRadius = 50 - 28 * m + "%";
      o.style.transform = `translate(${ox + (tx - ox) * m - sz / 2}px,${oy + (ty - oy) * m - sz / 2}px)`;
      o.style.opacity = String(split ? 1 - seg(z, 0.76, 0.8) : 0);
    }
    const done = z >= 0.82;
    if (done) delete prod.dataset.lock;
    else prod.dataset.lock = "1";
    prod.style.pointerEvents = done ? "auto" : "none";
  }
  rt.on(window, "resize", () => frame(true));
  let raf = 0;
  rt.on(window, "scroll", () => { if (!raf) raf = rt.raf(() => { raf = 0; frame(); }); }, { passive: true });
  frame(true);
  // decode the big photos now, while nothing moves, rather than the moment the zoom first paints them
  const decodeAll = () => (prod ? [...prod.querySelectorAll("img")] : []).forEach((im) => im.decode?.().catch(() => {}));
  rt.later(decodeAll, 1500);
  rt.shared.zoomFrame = frame;
  rt.onStop(() => (rt.shared.zoomFrame = null));
  return prod;
}

// ---- phones: the product cards pop in as they come into view ----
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

// ---- links that ask for the products ("Get started", the header's For people / For lawyers) ----
// They open the card they name and have the stepper take the page to the products stop.
function startProductsLinks(rt, S) {
  const off = stacked;
  rt.on(document, "click", (ev) => {
    const btn = ev.target.closest && ev.target.closest('[data-go="products"]');
    if (!btn || !rt.root.contains(btn)) return;
    ev.preventDefault();
    const card = btn.dataset.pr != null ? document.querySelectorAll("#products .pr-card")[+btn.dataset.pr] : null;
    if (card) card.click();
    if (off()) {
      if (card && S.prTo) S.prTo(+btn.dataset.pr);
    } else {
      S.read = Math.max(S.read || 0, 1); // straight to the products: the phone has already "read"
      S.head = 1;
    }
    if (S.stepTo) S.stepTo("products");
    else $("products").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

// ---- every piece of copy slides up as it comes into view (desktop and phone) ----
function startCopyReveal(rt, root) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const SKIP = ".nav,.ip-l,.ip-r,.ipv,#ipPhone,.cz-read,.cz-top,.pp,.pp-scr,.pr-media,.lt-wall,.mons,.glass-stage,#cP1,.pflyset,[data-t],.ask,.pm-orb,svg";
  const els = [...root.querySelectorAll("main h1,main h2,main h3,main h4,main p,main li,main .btn,main .pr-strip,main .hlaw,footer h3,footer h4,footer p,footer li,footer a")].filter((e) => !e.closest(SKIP) && e.textContent.trim() && !e.parentElement.closest(".su"));
  const sib = new Map();
  els.forEach((e) => {
    const p = e.parentElement, n = sib.get(p) || 0;
    sib.set(p, n + 1);
    e.classList.add("su");
    e.style.setProperty("--sud", Math.min(n, 5) * 80 + "ms");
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
  rt.on(window, "scroll", chk, { passive: true });
  rt.on(window, "resize", chk);
  rt.later(chk, 60);
  rt.every(chk, 700);
}
