/* =========================================================
   VISTAAR landing page
   Edit CONFIG below: every [bracket] on the page is filled from here.
   ========================================================= */
const CONFIG = {
  whatsapp: "919999999999",          // country code + number, digits only  <-- REPLACE
  phone: "+919999999999",            // for tel: links                       <-- REPLACE
  phoneDisplay: "[+91 99999 99999]",
  email: "[hello@yourdomain.com]",
  legalName: "[Registered business name]",
  address: "[Full business address], Bengaluru",
  gst: "[GST number]",
  googleReviewsUrl: "#",             // your Google Maps review link
  rating: "[4.8]",
  reviews: "[120]",
  events: "[300+]",
  replyTime: "[15 min]",
  quoteTime: "[2 hours]",
  photoDelivery: "[48 hours]",
  photoDeliveryShort: "[48H]",
  eventHours: "[4-hour]",
  slotsLeft: "[4]",
  offer: "[Free same-day highlight reel on bookings this month]",
  price1: "[X]",
  price2: "[X]",
  price3: "[X]",
};

/* Event carried in from the ad: ?event=rr | townhall | fyend | launch | founder | inauguration
   (utm_content works too). It changes the headline, preselects the event and fills WhatsApp. */
const EVENTS = {
  rr:           { word: "R&R night",    name: "R&R / award night" },
  townhall:     { word: "townhall",     name: "townhall" },
  fyend:        { word: "FY-end party", name: "FY-end party" },
  launch:       { word: "launch",       name: "product launch" },
  founder:      { word: "founder meet", name: "founder / HNI meet" },
  inauguration: { word: "inauguration", name: "inauguration" },
};

document.documentElement.classList.add("js");
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- fill config ---------- */
$$("[data-cfg]").forEach((el) => { const v = CONFIG[el.dataset.cfg]; if (v != null) el.textContent = v; });
$$('[data-cfg-href="googleReviewsUrl"]').forEach((a) => (a.href = CONFIG.googleReviewsUrl));
$$('[data-cfg-href="mailto"]').forEach((a) => (a.href = "mailto:" + CONFIG.email.replace(/[\[\]]/g, "")));
$("#yr").textContent = new Date().getFullYear();

/* ---------- tracking (Meta Pixel / GA4 if present) ---------- */
function track(label) {
  try { window.fbq && window.fbq("track", "Contact", { content_name: label }); } catch (e) {}
  try { window.gtag && window.gtag("event", "generate_lead", { method: label }); } catch (e) {}
}

/* ---------- state ---------- */
const params = new URLSearchParams(location.search);
const adKey = (params.get("event") || params.get("utm_content") || "").toLowerCase();
const state = {
  event: EVENTS[adKey] ? adKey : null,
  guests: "100–300 guests",
  when: "next month",
  need: "photo + video",
  slot: "next month",
};
const eventName = () => (state.event ? EVENTS[state.event].name : "event");

/* ---------- WhatsApp + call links ---------- */
const waUrl = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
function messageFor(kind, el) {
  const ev = eventName();
  switch (kind) {
    case "pkg": return `Hi Vistaar, I'd like to check dates for the "${el.dataset.pkg}" package for our ${ev}.`;
    case "slot": return `Hi Vistaar, I'd like to book photo + video for our ${ev}, ${state.slot}. Please share the price and crew plan.`;
    case "custom": return "Hi Vistaar, I'd like a custom quote for a corporate film / podcast.";
    case "modal": return `Hi Vistaar, I saw your ${el.dataset.ref || "reel"} and want something like it for our ${ev}.`;
    default: return `Hi Vistaar, I'd like to check dates and prices for photo + video for our ${ev}.`;
  }
}
document.addEventListener("click", (e) => {
  const wa = e.target.closest("[data-wa]");
  if (wa) {
    e.preventDefault();
    track("whatsapp_" + wa.dataset.wa);
    window.open(waUrl(messageFor(wa.dataset.wa, wa)), "_blank", "noopener");
    return;
  }
  const call = e.target.closest("[data-call]");
  if (call) { track("call"); call.href = "tel:" + CONFIG.phone; }
});

/* ---------- ad event → headline ---------- */
if (state.event) $$("[data-event-word]").forEach((el) => (el.textContent = EVENTS[state.event].word));

/* ---------- top bar, dock, fab ---------- */
const topbar = $("#topbar"), dock = $("#dock"), fab = $(".fab"), hero = $("#hero"), closeSec = $("#close");
let closeVisible = false;
new IntersectionObserver(([en]) => { closeVisible = en.isIntersecting; onScroll(); }, { threshold: 0.15 }).observe(closeSec);

/* ---------- hero: wall straightens + timecode ---------- */
const wall = $("#wall .wall__grid");
const tc = $("#timecode");
const t0 = performance.now();
(function tick() {
  const f = Math.floor((performance.now() - t0) / 40); // 25 fps
  const p = (n) => String(n).padStart(2, "0");
  tc.textContent = `${p(Math.floor(f / 90000) % 24)}:${p(Math.floor(f / 1500) % 60)}:${p(Math.floor(f / 25) % 60)}:${p(f % 25)}`;
  setTimeout(tick, 40);
})();

/* ---------- closing wordmark rise ---------- */
const big = $("#bigword");

function onScroll() {
  const y = scrollY, vh = innerHeight;
  topbar.classList.toggle("is-solid", y > 20);
  const pastHero = y > hero.offsetHeight * 0.7;
  dock.classList.toggle("is-on", pastHero && !closeVisible);
  fab.classList.toggle("is-on", pastHero && !closeVisible);

  if (!reduceMotion) {
    const p = Math.min(1, y / (hero.offsetHeight * 0.9));
    wall.style.setProperty("--rx", `${26 - 26 * p}deg`);
    wall.style.setProperty("--ry", `${-16 + 16 * p}deg`);
    wall.style.setProperty("--rz", `${7 - 7 * p}deg`);
    wall.style.setProperty("--s", `${1 + 0.08 * p}`);

    const r = big.parentElement.getBoundingClientRect();
    const foot = big.parentElement.nextElementSibling.offsetHeight; // fully risen exactly at page end
    const q = Math.max(0, Math.min(1, (vh - r.top) / (r.height + foot)));
    big.style.setProperty("--rise", `${40 - 40 * q}%`);
  }
}
let ticking = false;
addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(() => { onScroll(); ticking = false; }); ticking = true; } }, { passive: true });
addEventListener("resize", onScroll);
onScroll();

/* ---------- reveal ---------- */
const io = new IntersectionObserver((ens) => ens.forEach((en) => {
  if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
}), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el) => io.observe(el));

/* ---------- raw vs edit slider ---------- */
(() => {
  const box = $("#compare"), range = $(".compare__range", box);
  const set = (v) => { v = Math.max(0, Math.min(100, v)); box.style.setProperty("--pos", v + "%"); range.value = v; };
  let drag = false, sx = 0, sy = 0, decided = false;
  const fromEvent = (e) => { const r = box.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
  box.addEventListener("pointerdown", (e) => { drag = true; decided = e.pointerType === "mouse"; sx = e.clientX; sy = e.clientY; if (decided) { box.setPointerCapture(e.pointerId); set(fromEvent(e)); } });
  box.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (!decided) { // on touch: only take over if the gesture is horizontal
      if (Math.abs(e.clientX - sx) < 6 && Math.abs(e.clientY - sy) < 6) return;
      if (Math.abs(e.clientY - sy) > Math.abs(e.clientX - sx)) { drag = false; return; }
      decided = true; box.setPointerCapture(e.pointerId);
    }
    set(fromEvent(e));
  });
  const end = () => (drag = false);
  box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
  box.addEventListener("click", (e) => set(fromEvent(e)));
  range.addEventListener("input", () => set(+range.value));
  box.tabIndex = 0;
  box.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") set(+range.value - 5); if (e.key === "ArrowRight") set(+range.value + 5); });

  // one-time hint so people know it moves
  if (!reduceMotion) {
    new IntersectionObserver(([en], obs) => {
      if (!en.isIntersecting) return; obs.disconnect();
      const seq = [50, 30, 70, 50]; let i = 0;
      const step = () => { if (i >= seq.length - 1) return; const a = seq[i], b = seq[i + 1], t1 = performance.now();
        (function an(t) { const k = Math.min(1, (t - t1) / 600), e2 = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; set(a + (b - a) * e2); if (k < 1) requestAnimationFrame(an); else { i++; step(); } })(t1); };
      setTimeout(step, 500);
    }, { threshold: 0.6 }).observe(box);
  }
})();

/* ---------- reels 3D carousel ---------- */
(() => {
  const track = $("#reelsTrack"), phones = $$(".phone", track), dots = $("#reelDots");
  let active = 1;
  phones.forEach((_, i) => { const b = document.createElement("button"); b.setAttribute("aria-label", `Reel ${i + 1}`); b.onclick = () => go(i); dots.appendChild(b); });
  function layout() {
    const w = phones[0].offsetWidth, mobile = innerWidth < 640;
    const gap = w * (mobile ? 0.58 : 0.74);
    phones.forEach((ph, i) => {
      const d = i - active, a = Math.abs(d);
      ph.style.transform = `translateX(${d * gap}px) translateZ(${-a * 140}px) rotateY(${-d * 26}deg) scale(${a ? 0.86 : 1})`;
      ph.style.opacity = a > 2 ? 0 : a === 2 ? 0.45 : 1;
      ph.style.filter = a ? "brightness(.55)" : "none";
      ph.style.zIndex = 10 - a;
      ph.classList.toggle("is-active", !a);
      ph.setAttribute("aria-hidden", a > 2 ? "true" : "false");
      ph.tabIndex = a > 2 ? -1 : 0;
    });
    $$("button", dots).forEach((b, i) => b.classList.toggle("is-on", i === active));
  }
  const go = (i) => { active = (i + phones.length) % phones.length; layout(); };
  $("#reelPrev").onclick = () => go(active - 1);
  $("#reelNext").onclick = () => go(active + 1);
  phones.forEach((ph, i) => ph.addEventListener("click", (e) => { if (moved) { e.preventDefault(); return; } if (i !== active) go(i); else openModal(ph); }));

  // swipe
  let sx = 0, sy = 0, down = false, moved = false;
  const wrap = $("#reelsWrap");
  wrap.addEventListener("pointerdown", (e) => { down = true; moved = false; sx = e.clientX; sy = e.clientY; });
  wrap.addEventListener("pointermove", (e) => { if (down && Math.abs(e.clientX - sx) > 10 && Math.abs(e.clientX - sx) > Math.abs(e.clientY - sy)) moved = true; });
  wrap.addEventListener("pointerup", (e) => { if (!down) return; down = false; const dx = e.clientX - sx; if (moved && Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1)); setTimeout(() => (moved = false), 0); });
  wrap.addEventListener("pointercancel", () => (down = false));
  addEventListener("resize", layout);
  layout();
})();

/* ---------- quote builder ---------- */
(() => {
  const cards = $$(".ev"), msg = $("#quoteMsg"), send = $("#quoteSend");
  const text = () => {
    const ev = state.event ? `our ${EVENTS[state.event].name}` : "our event";
    return `Hi Vistaar, I need ${state.need} for ${ev}, ${state.guests}, ${state.when}.`;
  };
  const render = () => {
    cards.forEach((c) => c.setAttribute("aria-checked", c.dataset.ev === state.event ? "true" : "false"));
    msg.textContent = text();
  };
  cards.forEach((c) => c.addEventListener("click", () => {
    state.event = c.dataset.ev; render();
    if (state.event) $$("[data-event-word]").forEach((el) => (el.textContent = EVENTS[state.event].word));
  }));
  $$(".chips").forEach((group) => group.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip"); if (!chip) return;
    $$(".chip", group).forEach((c) => c.classList.toggle("is-on", c === chip));
    state[group.dataset.group] = chip.dataset.v; render();
  }));
  send.addEventListener("click", (e) => { e.preventDefault(); track("whatsapp_quote_builder"); window.open(waUrl(text()), "_blank", "noopener"); });
  render();

  // bring the ad's event card into view inside the scroller (mobile)
  if (state.event) {
    const c = cards.find((x) => x.dataset.ev === state.event);
    const sc = $("#events");
    if (c && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = c.offsetLeft - sc.offsetLeft - 20;
  }

  // 3D tilt on hover (desktop pointers only)
  if (matchMedia("(hover: hover) and (min-width: 900px)").matches && !reduceMotion) {
    cards.forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(10px)`;
      });
      c.addEventListener("pointerleave", () => (c.style.transform = ""));
    });
  }
})();

/* ---------- C4 booking ticket: when is your event ---------- */
(() => {
  const g = $("#slotChips");
  g.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip"); if (!chip) return;
    $$(".chip", g).forEach((c) => { c.classList.toggle("is-on", c === chip); c.setAttribute("aria-checked", c === chip); });
    state.slot = chip.dataset.v;
  });
})();

/* ---------- C2 film negative: seamless loop ---------- */
(() => {
  const track = $("#filmTrack");
  [...track.children].forEach((f) => { const c = f.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; track.appendChild(c); });
})();

/* ---------- services: hover photo ---------- */
(() => {
  const peek = $("#rowPeek");
  if (!matchMedia("(hover: hover) and (min-width: 900px)").matches) return;
  $$(".row").forEach((row) => {
    row.addEventListener("pointerenter", () => { peek.src = row.dataset.img; peek.classList.add("is-on"); });
    row.addEventListener("pointerleave", () => peek.classList.remove("is-on"));
    row.addEventListener("pointermove", (e) => { peek.style.left = e.clientX + 150 + "px"; peek.style.top = e.clientY + "px"; });
  });
})();

/* ---------- count-up stats ---------- */
(() => {
  const els = $$("[data-count]");
  const ob = new IntersectionObserver((ens) => ens.forEach((en) => {
    if (!en.isIntersecting) return; ob.unobserve(en.target);
    const el = en.target, n = +el.dataset.count, fmt = el.dataset.fmt;
    if (reduceMotion) return;
    const t1 = performance.now();
    (function an(t) { const k = Math.min(1, (t - t1) / 1400), v = Math.round(n * (1 - Math.pow(1 - k, 3))); el.textContent = fmt.replace("#", v); if (k < 1) requestAnimationFrame(an); })(t1);
  }), { threshold: 0.6 });
  els.forEach((el) => ob.observe(el));
})();

/* ---------- FAQ: one open at a time ---------- */
$$("#faqList details").forEach((d) => d.addEventListener("toggle", () => {
  if (d.open) $$("#faqList details").forEach((o) => { if (o !== d) o.open = false; });
}));

/* ---------- video modal ---------- */
const modal = $("#modal"), media = $("#modalMedia");
let lastFocus = null;
function openModal(el) {
  lastFocus = el;
  const src = el.dataset.video, title = el.dataset.title || "Reel", img = $("img", el);
  media.innerHTML = src
    ? `<video src="${src}" autoplay playsinline controls></video>`
    : `<img src="${img.src.replace(/w=\d+/, "w=900")}" alt=""><p class="modal__ph">Reel placeholder: add the video file in data-video</p>`;
  $("#modalTitle").textContent = title;
  $('#modal [data-wa="modal"]').dataset.ref = title + " reel";
  modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  $(".modal__x", modal).focus();
}
function closeModal() {
  modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = ""; media.innerHTML = "";
  lastFocus && lastFocus.focus();
}
$$(".frame, .review__media").forEach((el) => el.addEventListener("click", () => openModal(el)));
$$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeModal));
addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal(); });
