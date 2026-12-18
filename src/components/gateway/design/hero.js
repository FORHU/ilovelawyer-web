import { $, reduced } from "./runtime";

// The header, the hero's entrance and drift, and the ask bar. The cards round the person follow
// the problem the ask bar is typing: employment, housing, family, money, car.

const E = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Each case: the cards' content (chat, email, document, photos, voice note) and, for a wide screen,
// where each card sits. Every word goes through rt.t, so the Korean page's cards are Korean.
const CASES = {
  Employment: {
    chat: { who: "Sam", sub: "Line manager", day: "Tue 3 March", m: [[0, "From Monday you’re on early shifts, 6am start."], [1, "That isn’t what my contract says. Can we talk?"], [0, "HR will be in touch."]] },
    email: { from: "HR Team", ini: "H", date: "2 Apr", subj: "Your employment", body: "Please find attached a letter about your role. Your last working day will be 30 April.", file: "Letter-02-Apr.pdf" },
    doc: { t: "Employment contract", m: "Contract.pdf", h: "9. Notice", x: "Either party may end this agreement by giving <mark>one month’s notice in writing</mark>.", p: "Page 4 of 11" },
    photos: [["snap-work", "Staff rota · 3 Mar"], ["snap-letter", "The letter · 2 Apr"], ["snap-payslip", "Payslip · March"]],
    voice: { len: "0:48", cap: "After the HR meeting" },
  },
  Housing: {
    lay: { cP1: { left: 20, top: -30, rotate: -5 }, cTime: { left: 0, top: 310, width: 380, flat: 1 }, cChat: { right: 90, top: 20, width: 360 }, cDocs: { right: 0, top: 330, width: 400 }, cP2: { left: 40, top: 590 } },
    chat: { who: "Landlord", sub: "Flat 3B", day: "Fri 28 February", m: [[1, "Keys are back with you. When will the deposit come back?"], [0, "I’ll check the flat first."], [1, "It’s been 12 days now."]] },
    email: { from: "Kestrel Lettings", ini: "K", date: "5 Mar", subj: "Check-out inspection", body: "We’ve completed the inspection and will be in touch about your deposit.", file: "Inspection-report.pdf" },
    doc: { t: "Tenancy agreement", m: "Tenancy-agreement.pdf", h: "7. Deposit", x: "The deposit will be returned <mark>within 10 days</mark> of the end of the tenancy, less any agreed deductions.", p: "Page 4 of 9" },
    photos: [["snap-flat", "Moving-out day · 28 Feb"], ["snap-tenancy", "Tenancy agreement"], ["snap-inventory", "Check-in inventory"], ["snap-meter", "Meter reading · 28 Feb"], ["snap-phone-email", "Letting agent’s email"]],
    voice: { len: "1:12", cap: "Call with the landlord" },
  },
  Family: {
    lay: { cDocs: { left: 0, top: 10, width: 400 }, cP1: { left: 70, top: 265, rotate: -3 }, cP2: { left: 390, top: 570 }, cChat: { right: 110, top: 0, width: 360 }, cTime: { right: 0, top: 320, width: 380, flat: 1 } },
    chat: { who: "Alex", sub: "", day: "Sat 1 November", m: [[1, "The payment didn’t come in again this month."], [0, "I’ll sort it."], [1, "That’s three months now."]] },
    email: { from: "Your bank", ini: "B", date: "2 Oct", subj: "Your statement is ready", body: "Your September statement is now ready to view.", file: "Statement-Sep.pdf" },
    doc: { t: "Support agreement", m: "Support-agreement.pdf", h: "3. Payments", x: "Payments are made <mark>on the 1st of each month</mark> by bank transfer.", p: "Page 2 of 5" },
    photos: [["snap-calendar", "Missed dates · Nov"], ["snap-agreement", "Signed agreement"], ["snap-phone-bank", "Bank app · Nov"], ["snap-envelope", "Bank letter · Oct"]],
    voice: { len: "0:35", cap: "What we agreed in June" },
  },
  Car: {
    lay: { cP1: { left: 10, top: -30 }, cDocs: { left: 0, top: 320, width: 390 }, cP2: { left: 40, top: 590 }, cChat: { right: 120, top: 10, width: 360 }, cTime: { right: 0, top: 300, width: 380, flat: 1 } },
    chat: { who: "Pick-up desk", sub: "Car hire", day: "Sat 12 April", m: [[1, "Sending photos of the bumper before I drive off."], [0, "Thanks, noted on your booking."], [0, "Have a good trip!"]] },
    email: { from: "DriveEasy Rentals", ini: "D", date: "15 Apr", subj: "Your return inspection", body: "We found damage to the rear bumper on return and will be in touch.", file: "Return-report.pdf" },
    doc: { t: "Rental agreement", m: "Rental-agreement.pdf", h: "5. Vehicle condition", x: "Damage <mark>noted at collection</mark> is recorded on your booking.", p: "Page 3 of 6" },
    photos: [["snap-car", "Pick-up · 12 Apr"], ["snap-rental-form", "Condition report"], ["snap-dash", "Mileage at return · 15 Apr"]],
    voice: { len: "0:41", cap: "Walk-around at pick-up" },
  },
  Money: {
    lay: { cP1: { left: 40, top: -20, rotate: -4 }, cChat: { left: 0, top: 320, width: 380 }, cTime: { right: 150, top: 30, width: 400 }, cDocs: { right: 0, top: 360, width: 380 }, cP2: { right: 430, top: 575 } },
    chat: { who: "Shop support", sub: "Online chat", day: "Tue 20 May", m: [[1, "The frame was split when it arrived."], [0, "Thanks for the photos. We’re looking into it."], [0, "We can’t offer a refund on this item."]] },
    email: { from: "Sofa Co.", ini: "S", date: "27 May", subj: "Re: Order 48211", body: "We’re sorry, but we’re unable to offer a refund for this item.", file: "Order-48211.pdf" },
    doc: { t: "Order confirmation", m: "Order-48211.pdf", h: "Delivery", x: "Ordered and <mark>paid in full on 4 May</mark>. Delivered 19 May.", p: "Page 1 of 1" },
    photos: [["snap-sofa", "Delivery day · 19 May"], ["snap-box", "The box it came in"], ["snap-screen-laptop", "Shop chat · 20 May"], ["snap-receipt", "Receipt · 4 May"]],
    voice: { len: "0:52", cap: "Call with the shop" },
  },
};

// What the ask bar types, and the case the cards show while it does.
const LINES = [["Employment", "I was let go without any notice"], ["Housing", "My landlord won’t give my deposit back"], ["Family", "Child support stopped three months ago"], ["Money", "A shop won’t refund a broken sofa"], ["Car", "The rental company says I damaged the car"], [null, "I’m sorting out Mum’s estate"]];

/** @param {ReturnType<import("./runtime").createRuntime>} rt */
export function startHero(rt) {
  const { t, root } = rt;
  const nav = $("nav");
  const sky = $("sky");
  const cardIds = ["cChat", "cDocs", "cTime", "cP1", "cP2"];
  const el = (id) => $(id);
  if (!sky || cardIds.some((id) => !el(id))) return;

  root.classList.add("motion");
  rt.onStop(() => root.classList.remove("motion", "loaded"));
  rt.raf(() => rt.later(() => root.classList.add("loaded"), 150));

  // The header goes solid once the sky is behind it, or while the pointer is on it.
  const onScroll = () => nav && nav.classList.toggle("solid", nav.matches(":hover") || scrollY > sky.offsetTop + sky.offsetHeight - 80);
  rt.on(window, "scroll", onScroll, { passive: true });
  onScroll();
  if (nav) {
    rt.on(nav, "mouseenter", () => nav.classList.add("solid"));
    rt.on(nav, "mouseleave", onScroll);
  }

  // Sections that fade in as they're scrolled to.
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        e.target.querySelectorAll(".pop").forEach((p) => {
          p.style.opacity = 1;
          p.style.transform = "none";
        });
        io.unobserve(e.target);
      }),
    { threshold: 0.15 },
  );
  root.querySelectorAll(".rv").forEach((x) => io.observe(x));
  rt.onStop(() => io.disconnect());

  // The glass cards drift as the page scrolls.
  const drifting = [...sky.querySelectorAll(".g[data-speed]")];
  const person = $("person");
  const skyImage = sky.querySelector(".skyimg");
  const drift = () => {
    if (innerWidth < 900) {
      drifting.forEach((c) => (c.style.transform = ""));
      person.style.transform = skyImage.style.transform = "";
      return;
    }
    const y = Math.min(scrollY, 900);
    drifting.forEach((c) => (c.style.transform = `translateY(${-y * parseFloat(c.dataset.speed)}px)`));
    skyImage.style.transform = `translateY(${y * 0.3}px)`;
  };
  rt.on(window, "scroll", drift, { passive: true });
  drift();

  // ---- the cards follow the case ----
  const WV = [6, 12, 18, 9, 14, 20, 11, 7, 15, 19, 10, 6, 13, 17, 8, 12, 5].map((h) => `<i style="height:${h}px"></i>`).join("");
  const lines = (n) => Array.from({ length: n }, (_, i) => `<div class="pp-l" style="width:${[100, 94, 97, 72, 88, 100, 64][i % 7]}%"></div>`).join("");
  function paint(c) {
    cardIds.forEach((id) => {
      const o = el(id);
      const L = ((innerWidth > 1180 && c.lay) || {})[id] || {};
      const px = (v) => (v == null ? "" : v + "px");
      o.style.left = L.left != null ? px(L.left) : L.right != null ? "auto" : "";
      o.style.right = L.right != null ? px(L.right) : L.left != null ? "auto" : "";
      o.style.top = px(L.top);
      o.style.width = px(L.width);
      o.style.rotate = L.rotate != null ? L.rotate + "deg" : "";
      o.classList.toggle("flat", !!L.flat);
    });
    const h = c.chat, m = c.email, d = c.doc, v = c.voice;
    el("cChat").innerHTML = `<div class="fill"><div class="ms-h"><span class="av">${E(t(h.who)[0])}</span><span><b>${E(t(h.who))}</b>${h.sub ? `<small>${E(t(h.sub))}</small>` : ""}</span></div>
  <div class="ms-b"><span class="ms-d">${E(t(h.day))}</span>${h.m.map((x) => `<div class="bb ${x[0] ? "me" : "th"}">${E(t(x[1]))}</div>`).join("")}</div></div>`;
    el("cDocs").innerHTML = `<div class="fill"><div class="em-top"><b>${E(t("Inbox"))}</b><span>${E(t("1 of 38"))}</span></div><div class="em"><span class="av">${E(t(m.from)[0])}</span>
  <div class="em-f"><b>${E(t(m.from))}</b><span>${E(t(m.date))}</span></div><div class="em-s">${E(t(m.subj))}</div><p class="em-p">${E(t(m.body))}</p>${m.file ? `<span class="em-a"><i>PDF</i>${E(m.file)}</span>` : ""}</div></div>`;
    el("cTime").innerHTML = `<div class="fill"><div class="pp-t">${E(t(d.t))}</div><div class="pp-m">${E(d.m)}</div>${lines(4)}<div class="pp-h">${E(t(d.h))}</div><p class="pp-x">${t(d.x)}</p>${lines(3)}<div class="pp-f"><span>${E(t(d.p))}</span><span>${E(t("Initials ____"))}</span></div></div>`;
    el("cP1").innerHTML = `<div class="fill">${[c.photos[0], ...c.photos.slice(1).sort(() => Math.random() - 0.5)].slice(0, 3).map((x) => `<div class="pr"><span class="ph"><img src="/gateway/${E(x[0])}.jpg" alt="" onerror="this.closest('.pr').remove()"></span><p>${E(t(x[1]))}</p></div>`).join("")}</div>`;
    el("cP2").innerHTML = `<span class="fill" style="display:flex;align-items:center;gap:10px"><span class="pl">▶</span><span class="wv">${WV}</span><small>${E(v.len)} · ${E(t(v.cap))}</small></span>`;
    rt.raf(spreadPrints);
  }

  // The photo prints spread out: the first stays where the layout puts it, the others find free sky.
  function spreadPrints() {
    const box = el("cP1");
    if (!box) return;
    const prs = [...box.querySelectorAll(".pr")];
    prs.forEach((p) => {
      p.style.left = p.style.top = p.style.rotate = p.style.zIndex = "";
    });
    box.classList.toggle("spread", innerWidth > 1180);
    if (innerWidth <= 1180 || prs.length < 2) return;
    const st = box.offsetParent, W = st.offsetWidth, H = st.offsetHeight, PW = 150, PH = Math.round(PW * 1.25 + 34);
    const bx = box.offsetLeft, by = box.offsetTop;
    const taken = ["cChat", "cDocs", "cTime", "cP2"].map((id) => {
      const e = el(id);
      return [e.offsetLeft - 14, e.offsetTop - 14, e.offsetLeft + e.offsetWidth + 14, e.offsetTop + e.offsetHeight + 14];
    });
    const face = [W * 0.31, -80, W * 0.69, H + 200]; // clear of her whole figure
    const top = [W * 0.22, -80, W * 0.78, -6]; // and of the search bar
    const sr = st.getBoundingClientRect();
    const xl = Math.max(-10, -sr.left + 40), xr = Math.min(W - PW + 10, innerWidth - sr.left - PW - 60);
    const ov = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    const first = [bx, by, bx + PW, by + PH];
    const placed = [first];
    prs[0].style.left = "0px";
    prs[0].style.top = "0px";
    const rots = [7, -6, 5];
    for (let k = 1; k < prs.length; k++) {
      let best = null, bs = 1e18;
      for (let x = xl; x <= xr; x += 20) {
        for (let y = -50; y <= H - PH - 30; y += 20) {
          const r = [x, y, x + PW, y + PH];
          let s = 0;
          taken.forEach((tk) => (s += ov(r, tk) * 6));
          s += ov(r, face) * 10 + ov(r, top) * 10;
          placed.forEach((p) => (s += ov(r, [p[0] - 20, p[1] - 20, p[2] + 20, p[3] + 20]) * 8));
          const d = Math.min(...placed.map((p) => Math.hypot(p[0] - x, p[1] - y)));
          s -= Math.min(d, 520) * 40; // prefer spread out
          if (s < bs) { bs = s; best = r; }
        }
      }
      placed.push(best);
      const p = prs[k];
      p.style.left = best[0] - bx + "px";
      p.style.top = best[1] - by + "px";
      p.style.rotate = rots[k % 3] + "deg";
      p.style.zIndex = 3;
    }
  }
  rt.on(window, "resize", () => rt.raf(spreadPrints));

  const cards = cardIds.map(el);
  let swapping = null;
  function show(c) {
    if (reduced()) { paint(c); return; }
    clearTimeout(swapping);
    cards.forEach((x, i) => {
      x.style.transition = `translate .45s cubic-bezier(.5,0,.75,0) ${i * 70}ms, opacity .35s ease ${i * 70 + 80}ms`;
      x.style.translate = "0 -46px";
      x.style.opacity = "0";
    });
    swapping = rt.later(() => {
      paint(c);
      cards.forEach((x) => { x.style.transition = "none"; x.style.translate = "0 70px"; });
      void root.offsetHeight;
      cards.forEach((x, i) => {
        x.style.transition = `translate .9s cubic-bezier(.16,.84,.24,1) ${i * 90}ms, opacity .6s ease ${i * 90}ms`;
        x.style.translate = "0 0";
        x.style.opacity = "1";
      });
      swapping = rt.later(() => cards.forEach((x) => { x.style.transition = x.style.translate = x.style.opacity = ""; }), 1400);
    }, 420 + cards.length * 70);
  }
  rt.onStop(() => clearTimeout(swapping));

  paint(CASES.Employment);
  const pick = (k) => CASES[k] && show(CASES[k]);

  // ---- the ask bar types example problems; the cards follow ----
  const form = $("ask"), input = $("askIn"), out = $("askTxt");
  if (!form || !input || !out) return;
  const examples = LINES.map(([area, text]) => [area, t(text)]);
  let li = 0, ci = 0, deleting = false, tm = null, paused = false;
  function step() {
    if (paused) return;
    const [area, text] = examples[li];
    if (!deleting && ci === 0 && area) pick(area);
    if (!deleting) {
      ci++;
      out.textContent = text.slice(0, ci);
      if (ci >= text.length) { deleting = true; tm = rt.later(step, 2200); return; }
      tm = rt.later(step, 48 + Math.random() * 40);
    } else {
      ci--;
      out.textContent = text.slice(0, ci);
      if (ci <= 0) { deleting = false; li = (li + 1) % examples.length; tm = rt.later(step, 350); return; }
      tm = rt.later(step, 22);
    }
  }
  function restart(i) {
    clearTimeout(tm);
    li = i; ci = 0; deleting = false;
    out.textContent = "";
    if (!paused) tm = rt.later(step, 250);
  }
  if (reduced()) out.textContent = examples[0][1];
  else rt.later(step, 1400);
  let engaged = false;
  rt.on(input, "focus", () => { engaged = true; paused = true; clearTimeout(tm); form.classList.add("typing"); });
  rt.on(input, "blur", () => {
    if (input.value.trim()) return;
    form.classList.remove("typing");
    paused = false;
    restart(li);
  });
  // Sent without typing, the bar sends the example on show, as the design did. If they'd clicked
  // into it and left it empty, the story box opens instead (get-started.tsx).
  rt.on(form, "submit", () => {
    if (!input.value.trim() && !engaged) input.value = examples[li][1];
  });
}
