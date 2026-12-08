// Eon Forge fx2: 3D card deck, kinetic "WE ARE COMING", circular reveals, section colour morph,
// war spotlight, velocity skew, nav scramble, gallery cursor label.
import { L, isTR } from "./i18n.js?v=2";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const narrow = () => window.innerWidth <= 900;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const R = (f) => (narrow() ? f.replace(".webp", "_m.webp") : f);

const GAMES = [
  { id: "glowline", name: "Glowline", genre: L("Neon Survivor", "Neon Hayatta Kalma"), c: "#5eeaff", img: "r_akim.webp" },
  { id: "river", name: "Blue's River", genre: L("Arcade Swimmer", "Arcade Yüzme"), c: "#4fd8ff", img: "r_blueriver.webp" },
  { id: "blockbolt", name: "BlockBolt", genre: L("Sliding Puzzle", "Kaydırmalı Bulmaca"), c: "#a477ff", img: "r_blockbolt.webp" },
  { id: "sunward", name: "Sunward", genre: L("Tower Stack", "Kule Yığma"), c: "#5effc8", img: "r_sunward.webp" },
  { id: "goomix", name: "GOOMIX", genre: L("Color Merge", "Renk Birleştirme"), c: "#ff6ac8", img: "r_goomix.webp" },
  { id: "tinyarcade", name: "Tiny Arcade", genre: L("13 Mini Games", "13 Mini Oyun"), c: "#22d3ff", img: "r_tinyarcade.webp" },
  { id: "bakkal", name: "Bakkal", genre: L("Coming soon", "Çok yakında"), c: "#ffba54", img: "r_bakkal.webp" },
];

/* ---------------- DOM: the deck goes before the game chapters, the kinetic type after War ---------------- */
const deck = document.createElement("div");
deck.className = "deck";
deck.id = "deck";
deck.innerHTML = `<div class="deck__pin">
  <div class="deck__stage">${GAMES.map((g, i) => `
    <a class="dcard" href="#game-${g.id}" style="--c:${g.c}; --i:${i}">
      <img class="dcard__img" src="assets/img/${R(g.img)}" alt="" loading="lazy">
      <span class="dcard__shine"></span>
      <span class="dcard__frame"></span>
      <span class="dcard__meta"><img src="assets/img/ic_${g.id}.webp" alt=""><b lang="en">${g.name}</b><i>${g.genre}</i></span>
      <span class="dcard__num">0${i + 1}</span>
    </a>`).join("")}
  </div>
  <p class="deck__hint"><span></span>${L("Scroll to deal", "Dağıtmak için kaydır")}</p>
</div>`;
const gameList = $("#gameList");
gameList && gameList.parentNode.insertBefore(deck, gameList);

const coming = document.createElement("section");
coming.className = "coming";
coming.id = "coming";
coming.setAttribute("aria-label", L("We are coming", "Geliyoruz"));
const word = (w) => [...w].map((ch) => `<span class="cl">${ch}</span>`).join("");
coming.innerHTML = `<div class="coming__pin">
  <div class="coming__glow"></div>
  <h2 class="coming__text">${isTR ? `<span class="cw">${word("ÇOK")}</span><br><span class="cw">${word("YAKINDA")}</span>` : `<span class="cw">${word("WE")}</span> <span class="cw">${word("ARE")}</span><br><span class="cw">${word("COMING")}</span>`}</h2>
  <p class="coming__sub">${L("New worlds are being forged right now.", "Yeni dünyalar şu anda ocakta şekilleniyor.")}</p>
</div>`;
const war = $("#war");
war && war.parentNode.insertBefore(coming, war.nextSibling);

/* war spotlight layer */
if (war) {
  const spot = document.createElement("div");
  spot.className = "war__spot";
  war.insertBefore(spot, $(".war__content", war));
  war.addEventListener("pointermove", (e) => {
    const r = war.getBoundingClientRect();
    war.style.setProperty("--mx", `${e.clientX - r.left}px`);
    war.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
}

/* gallery cursor label + nav scramble work immediately */
const cursor = $("#cursor");
if (cursor) {
  document.addEventListener("pointerover", (e) => {
    const shot = e.target.closest(".shot, .dcard");
    cursor.dataset.label = shot ? (shot.classList.contains("dcard") ? "PLAY" : "VIEW") : "";
  });
}
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=<>";
$$(".nav__links a").forEach((a) => {
  const final = a.textContent;
  let timer = null;
  a.addEventListener("mouseenter", () => {
    let f = 0;
    clearInterval(timer);
    timer = setInterval(() => {
      f++;
      a.textContent = [...final].map((c, i) => (c === " " || f / 10 > i / final.length ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
      if (f > 12) { clearInterval(timer); a.textContent = final; }
    }, 30);
  });
});

/* card tilt on hover (desktop) */
$$(".dcard").forEach((c) => {
  c.addEventListener("pointermove", (e) => {
    if (narrow()) return;
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    c.style.setProperty("--tx", `${x * 16}deg`);
    c.style.setProperty("--ty", `${-y * 16}deg`);
    c.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    c.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  });
  c.addEventListener("pointerleave", () => { c.style.setProperty("--tx", "0deg"); c.style.setProperty("--ty", "0deg"); });
  c.addEventListener("click", (e) => {
    e.preventDefault();
    window.lenis ? window.lenis.scrollTo(c.getAttribute("href"), { duration: 1.6 }) : document.querySelector(c.getAttribute("href"))?.scrollIntoView();
  });
});

/* ---------------- scroll choreography (built after main.js has made its own pins) ---------------- */
function build() {
  const mm = gsap.matchMedia();
  const cards = $$(".dcard");

  // section colour morph: the page's ground and accent glide as chapters change
  const MOODS = [["#hero", "#05060c", "#22d3ff"], ["#games", "#06071a", "#8b5cf6"], ["#game-glowline", "#03090f", "#5eeaff"],
    ["#game-river", "#030e18", "#4fd8ff"], ["#game-blockbolt", "#0a0518", "#a477ff"], ["#game-sunward", "#030f0c", "#5effc8"],
    ["#game-goomix", "#12061a", "#ff6ac8"], ["#game-tinyarcade", "#04060f", "#22d3ff"], ["#game-bakkal", "#120b04", "#ffba54"],
    ["#gallery", "#05060e", "#22d3ff"], ["#trailers", "#070612", "#8b5cf6"], ["#war", "#110309", "#ff2d75"],
    ["#coming", "#04050c", "#22d3ff"], ["#studio", "#07081a", "#8b5cf6"], ["#contact", "#05060c", "#22d3ff"]];
  MOODS.forEach(([sel, bg, acc]) => {
    const el = $(sel);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el, start: "top 55%", end: "bottom 55%",
      onToggle: (s) => s.isActive && gsap.to(document.documentElement, { "--bg": bg, "--accent": acc, duration: 0.9, ease: "power2.out", overwrite: "auto" }),
    });
  });

  mm.add("(min-width: 901px)", () => {
    // deck: stacked -> fanned out -> lifted
    const mid = (cards.length - 1) / 2;
    const spread = cards.map((_, i) => i - mid);
    const step = () => Math.min(window.innerWidth * 0.95 / cards.length, 300);
    gsap.set(cards, { xPercent: -50, yPercent: -50, transformPerspective: 1400 });
    cards.forEach((c, i) => gsap.set(c, { x: 0, y: i * -8, z: i * -30, rotateZ: (i - mid) * 3, rotateY: -12 }));
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#deck", start: "top top", end: "+=170%", pin: ".deck__pin", scrub: 0.8 } });
    cards.forEach((c, i) => {
      tl.to(c, { x: () => spread[i] * step(), y: Math.abs(spread[i]) * 22, z: 0, rotateZ: spread[i] * 4, rotateY: spread[i] * -8, duration: 1, ease: "power3.inOut" }, i * 0.08);
    });
    tl.to(".dcard__shine", { "--sx": "160%", duration: 1, ease: "none" }, 0)
      .to(".deck__hint", { opacity: 0, duration: 0.3 }, 0.1)
      .to(cards, { y: (i) => -40 + Math.abs(spread[i]) * 10, rotateZ: 0, rotateY: 0, scale: 1.05, duration: 0.6, ease: "power2.out", stagger: 0.05 }, 1.2)
      .to(cards, { y: "-=60", opacity: 0, scale: 0.92, duration: 0.5, stagger: 0.05, ease: "power2.in" }, 2.1);

    // kinetic type: letters stand up out of the floor, then fill with light
    const letters = $$(".coming .cl");
    gsap.set(letters, { rotateX: -95, yPercent: 60, opacity: 0, transformOrigin: "50% 100%" });
    const ct = gsap.timeline({
      scrollTrigger: {
        trigger: "#coming", start: "top top", end: "+=140%", pin: ".coming__pin", scrub: 0.7,
        onUpdate: (s) => {
          const p = Math.max(0, (s.progress - 0.35) / 0.55);
          letters.forEach((l, i) => l.style.setProperty("--f", Math.min(1, Math.max(0, p * (letters.length + 3) - i) / 3).toFixed(3)));
        },
      },
    });
    ct.to(letters, { rotateX: 0, yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.5, ease: "back.out(1.6)" }, 0)
      .fromTo(".coming__sub", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3 }, 0.6)
      .to(".coming__glow", { scale: 1.6, opacity: 1, duration: 1 }, 0)
      .to(".coming__text", { scale: 0.92, letterSpacing: "0.02em", duration: 1, ease: "none" }, 0.2);

    // each game background opens as a circle while its chapter slides in
    $$(".game").forEach((sec) => {
      gsap.fromTo($(".game__bg", sec), { clipPath: "circle(12% at 72% 52%)" }, {
        clipPath: "circle(110% at 72% 52%)", ease: "power2.inOut",
        scrollTrigger: { trigger: sec, start: "top 95%", end: "top top", scrub: true },
      });
    });
  });

  mm.add("(max-width: 900px)", () => {
    gsap.from(cards, { y: 80, opacity: 0, rotateZ: (i) => (i - (cards.length - 1) / 2) * 4, stagger: 0.1, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: "#deck", start: "top 75%" } });
    const letters = $$(".coming .cl");
    gsap.set(letters, { rotateX: -90, yPercent: 50, opacity: 0, transformOrigin: "50% 100%" });
    ScrollTrigger.create({
      trigger: "#coming", start: "top 70%", once: true,
      onEnter: () => {
        gsap.to(letters, { rotateX: 0, yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.6, ease: "back.out(1.6)" });
        const o = { p: 0 };
        gsap.to(o, { p: 1, duration: 1.6, delay: 0.5, ease: "power2.inOut", onUpdate: () => letters.forEach((l, i) => l.style.setProperty("--f", Math.min(1, Math.max(0, o.p * (letters.length + 3) - i) / 3).toFixed(3))) });
        gsap.fromTo(".coming__sub", { opacity: 0, y: 20 }, { opacity: 1, y: 0, delay: 0.9, duration: 0.6 });
      },
    });
    // the spotlight wanders by itself on phones
    if (war && !reduce) gsap.to(war, { "--mx": "75%", "--my": "35%", duration: 3, repeat: -1, yoyo: true, ease: "sine.inOut" });
  });

  // headings lean a little with scroll speed
  if (window.lenis && !reduce) {
    const heads = $$(".section-head h2, .game__title, .gallery__head h2, .contact__title");
    const skew = heads.map((h) => gsap.quickTo(h, "skewY", { duration: 0.5, ease: "power3.out" }));
    window.lenis.on("scroll", (e) => {
      const v = Math.max(-6, Math.min(6, (e.velocity || 0) * 0.25));
      skew.forEach((q) => q(-v));
    });
  }

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
}

if (window.__eonScrollReady) build();
else window.addEventListener("eon:scroll-ready", build, { once: true });
