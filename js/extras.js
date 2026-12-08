// Eon Forge extras: scroll progress, section dots, decode text, contact constellation, gallery lightbox, back-to-top ring.
import { L } from "./i18n.js?v=2";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const lenis = () => window.lenis;
const narrow = () => window.innerWidth <= 900;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const go = (target) => (lenis() ? lenis().scrollTo(target, { duration: 1.5 }) : document.querySelector(target)?.scrollIntoView({ behavior: "smooth" }));

/* ---------- scroll progress ---------- */
const bar = document.createElement("div");
bar.className = "progress";
bar.innerHTML = "<span></span>";
document.body.appendChild(bar);
const fill = bar.firstElementChild;

/* ---------- back to top ring ---------- */
const top = document.createElement("button");
top.className = "totop";
top.setAttribute("aria-label", L("Back to top", "Başa dön"));
top.innerHTML = '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" class="totop__track"/><circle cx="24" cy="24" r="21" class="totop__ring" pathLength="1"/></svg><i>↑</i>';
document.body.appendChild(top);
top.addEventListener("click", () => (lenis() ? lenis().scrollTo(0, { duration: 1.8 }) : scrollTo({ top: 0, behavior: "smooth" })));
const ring = $(".totop__ring", top);

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? scrollY / max : 0;
  fill.style.transform = `scaleX(${p})`;
  ring.style.strokeDashoffset = String(1 - p);
  top.classList.toggle("is-on", scrollY > innerHeight * 0.8);
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- section dots ---------- */
const SECTIONS = [["#top", L("Home", "Ana sayfa")], ["#games", L("Games", "Oyunlar")], ["#gallery", L("Gallery", "Galeri")], ["#trailers", L("Trailer", "Fragman")], ["#war", L("War Games", "Savaş Oyunları")], ["#studio", L("Studio", "Stüdyo")], ["#contact", L("Contact", "İletişim")]];
const dots = document.createElement("nav");
dots.className = "dots";
dots.setAttribute("aria-label", L("Sections", "Bölümler"));
dots.innerHTML = SECTIONS.map(([id, label]) => `<a href="${id}" aria-label="${label}"><span>${label}</span><i></i></a>`).join("");
document.body.appendChild(dots);
$$("a", dots).forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); go(a.getAttribute("href") === "#top" ? "#hero" : a.getAttribute("href")); }));
SECTIONS.forEach(([id], i) => {
  const el = id === "#top" ? $("#hero") : $(id);
  if (!el) return;
  ScrollTrigger.create({
    trigger: el, start: "top 55%", end: "bottom 55%",
    refreshPriority: -1,  // measured after the pinned chapters further up have added their scroll distance
    onToggle: (s) => s.isActive && $$("a", dots).forEach((a, k) => a.classList.toggle("is-on", k === i)),
  });
});

/* ---------- decode text: labels resolve out of random glyphs ---------- */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>*+=";
function decode(el) {
  if (el.dataset.decoded) return;
  el.dataset.decoded = "1";
  const final = el.textContent;
  if (reduce) return;
  const len = final.length;
  let frame = 0;
  const total = Math.min(40, 14 + len);
  const tick = () => {
    frame++;
    let out = "";
    for (let i = 0; i < len; i++) {
      const ch = final[i];
      if (ch === " " || frame / total > i / len + 0.15) out += ch;
      else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (frame < total) setTimeout(tick, 33);
    else el.textContent = final;
  };
  tick();
  setTimeout(() => (el.textContent = final), 2500);  // never leave a label scrambled
}
$$(".eyebrow, .game__genre, .stat span, .war__soon, .shot figcaption").filter((el) => !el.closest(".hero")).forEach((el) => {
  // keep only the text node (eyebrows draw their line with a pseudo element)
  ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => decode(el) });
});

/* ---------- contact constellation: points drift, link up, and part around the cursor ---------- */
(function constellation() {
  const host = $(".contact");
  if (!host || reduce) return;
  const cv = document.createElement("canvas");
  cv.className = "constellation";
  host.prepend(cv);
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, pts = [], visible = false;
  const mouse = { x: -9999, y: -9999 };
  const dpr = Math.min(devicePixelRatio, 2);
  function size() {
    W = host.clientWidth;
    H = host.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(130, (W * H) / (narrow() ? 9000 : 12000)));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25, r: 1 + Math.random() * 1.6, h: Math.random() }));
  }
  size();
  addEventListener("resize", size);
  const setMouse = (x, y) => { const r = host.getBoundingClientRect(); mouse.x = x - r.left; mouse.y = y - r.top; };
  host.addEventListener("pointermove", (e) => setMouse(e.clientX, e.clientY));
  host.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(host);
  const LINK = 120;
  (function draw() {
    requestAnimationFrame(draw);
    if (!visible) return;
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 140 * 140) { const f = (1 - Math.sqrt(d2) / 140) * 0.9; p.vx += (dx / (Math.sqrt(d2) + 1)) * f; p.vy += (dy / (Math.sqrt(d2) + 1)) * f; }
      p.vx *= 0.96; p.vy *= 0.96;
      p.vx += (Math.random() - 0.5) * 0.02; p.vy += (Math.random() - 0.5) * 0.02;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x += W; if (p.x > W) p.x -= W; if (p.y < 0) p.y += H; if (p.y > H) p.y -= H;
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d < LINK) {
          const near = Math.max(0, 1 - Math.hypot((a.x + b.x) / 2 - mouse.x, (a.y + b.y) / 2 - mouse.y) / 220);
          ctx.strokeStyle = `rgba(${Math.round(34 + 105 * a.h)}, ${Math.round(211 - 119 * a.h)}, 255, ${(1 - d / LINK) * (0.18 + 0.5 * near)})`;
          ctx.lineWidth = 0.6 + near;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const p of pts) {
      ctx.fillStyle = p.h > 0.5 ? "rgba(160,130,255,.9)" : "rgba(110,230,255,.9)";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
  })();
})();

/* ---------- gallery lightbox (full 4K renders) ---------- */
(function lightbox() {
  const shots = $$(".shot");
  if (!shots.length) return;
  const box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.innerHTML = `<button class="lightbox__close" aria-label="${L("Close", "Kapat")}">×</button>
    <button class="lightbox__nav lightbox__nav--prev" aria-label="${L("Previous", "Önceki")}">‹</button>
    <figure class="lightbox__fig"><img alt=""><figcaption></figcaption></figure>
    <button class="lightbox__nav lightbox__nav--next" aria-label="${L("Next", "Sonraki")}">›</button>
    <div class="lightbox__count"></div>`;
  document.body.appendChild(box);
  const img = $("img", box), cap = $("figcaption", box), count = $(".lightbox__count", box);
  let idx = 0;
  const full = (src) => src.replace("_m.webp", ".webp");
  function show(i, dir = 0) {
    idx = (i + shots.length) % shots.length;
    const s = shots[idx], im = $("img", s);
    gsap.fromTo(img, { opacity: 0, x: dir * 60, scale: 0.97 }, { opacity: 1, x: 0, scale: 1, duration: 0.5, ease: "power3.out" });
    img.src = full(im.getAttribute("src"));
    img.alt = im.alt;
    cap.textContent = $("figcaption", s).textContent;
    cap.lang = $("figcaption", s).lang;
    count.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(shots.length).padStart(2, "0")}`;
  }
  function open(i) {
    show(i);
    box.classList.add("is-open");
    lenis() && lenis().stop();
  }
  function close() {
    box.classList.remove("is-open");
    lenis() && lenis().start();
  }
  shots.forEach((s, i) => { s.style.cursor = "zoom-in"; s.addEventListener("click", () => open(i)); });
  $(".lightbox__close", box).addEventListener("click", close);
  $(".lightbox__nav--prev", box).addEventListener("click", () => show(idx - 1, -1));
  $(".lightbox__nav--next", box).addEventListener("click", () => show(idx + 1, 1));
  box.addEventListener("click", (e) => e.target === box && close());
  addEventListener("keydown", (e) => {
    if (!box.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(idx + 1, 1);
    if (e.key === "ArrowLeft") show(idx - 1, -1);
  });
  let sx = 0;
  box.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  box.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
})();
