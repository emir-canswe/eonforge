// Eon Forge website: content, scroll choreography (GSAP + ScrollTrigger + Lenis) and the 3D hero.
import { L, isTR, applyStatic, GAMES_TR, CAPTIONS_TR, takeFastReturn } from "./i18n.js?v=2";

/* =================================================================================
   EDIT HERE: store links and contact. Leave "play" empty to show "Coming soon".
   ================================================================================= */
const CONFIG = {
  contactEmail: "",   // e.g. "hello@yourstudio.com" — the Contact button opens a mail to this address
  games: [
    {
      id: "glowline", name: "Glowline", genre: "Neon Survivor", accent: "#5eeaff", icon: "ic_glowline.webp", bg: "r_akim.webp",
      tagline: "Keep your light alive in neon space.",
      desc: "The darkness is coming and your craft is the last light left. Steer with one thumb while your weapons fire on their own, evolve them into devastating forms and outlast endless swarms, rule-breaking levels and four giant bosses.",
      chips: ["10 weapons, 10 evolutions", "4 giant bosses", "24-level campaign"],
      shots: ["s_gl1.webp", "s_gl2.webp", "s_gl3.webp"], clip: "glowline", play: "",
    },
    {
      id: "river", name: "Blue's River", genre: "Arcade Swimmer", accent: "#4fd8ff", icon: "ic_river.webp", bg: "r_blueriver.webp",
      tagline: "Swim upstream. Eat. Grow. Turn the tables.",
      desc: "Start as a tiny fry dodging sharks, hooks and logs. Every bite makes you bigger — until you are the Giant Titan and the sharks are on the menu. Unlock 30 fish, each with its own power.",
      chips: ["5 growth stages", "30 fish", "Free to play"],
      shots: ["s_br1.webp", "s_br2.webp", "s_br3.webp"], clip: "river", play: "https://play.google.com/store/apps/details?id=com.emircan.upstream",
    },
    {
      id: "blockbolt", name: "BlockBolt", genre: "Sliding Block Puzzle", accent: "#a477ff", icon: "ic_blockbolt.webp", bg: "r_blockbolt.webp",
      tagline: "Free the red block.",
      desc: "Slide the blocks, clear the path, bolt for the exit. Hand-tuned difficulty from first move to legendary, a fresh daily puzzle, a 45-second sprint and a zen mode for calm minds.",
      chips: ["500 levels", "Daily puzzle", "Sprint & Zen modes"],
      shots: ["s_bb1.webp", "s_bb2.webp", "s_bb3.webp"], clip: "blockbolt", play: "",
    },
    {
      id: "sunward", name: "Sunward", genre: "Tower Stack", accent: "#5effc8", icon: "ic_sunward.webp", bg: "r_sunward.webp",
      tagline: "One tap. Endless tower.",
      desc: "Drop each block dead centre — whatever hangs over is sliced away. The higher you climb, the more the tower sways. Build through a night bakery, neon Babel and a hand-cut paper diorama.",
      chips: ["One-tap play", "3 worlds", "Swaying physics"],
      shots: ["s_sw1.webp", "s_sw2.webp", "s_sw3.webp"], clip: "sunward", play: "",
    },
    {
      id: "goomix", name: "GOOMIX", genre: "Color Mix & Merge", accent: "#ff6ac8", icon: "ic_goomix.webp", bg: "r_goomix.webp",
      tagline: "Red + yellow = ?",
      desc: "Drop squishy paint blobs into the jar and watch touching colors mix like real paint. Merge matching blobs, fill color orders and discover all 13 colors — but mix three at once and you get mud.",
      chips: ["13 colors to discover", "Daily mix", "Cute blob outfits"],
      shots: ["s_gm1.webp", "s_gm2.webp", "s_gm3.webp"], clip: "goomix", play: "",
    },
    {
      id: "tinyarcade", name: "Tiny Arcade", genre: "13 Mini Games", accent: "#22d3ff", icon: "ic_tinyarcade.webp", bg: "r_tinyarcade.webp",
      tagline: "Thirteen games. One tiny app.",
      desc: "Sky Stack, Knife Master, Neon Snake, Merge Planets, Black Hole, Orbit Hop, Drop 2048 and more: thirteen quick one-thumb arcade games that take a second to learn and steal hours of high-score chasing.",
      chips: ["13 games", "One-thumb play", "Endless high scores"],
      shots: ["s_ta1.webp", "s_ta2.webp", "s_ta3.webp"], clip: "tinyarcade", play: "",
      minis: ["Sky Stack", "Color Rush", "Wall Jump", "Knife Master", "Ball Storm", "Drop 2048", "Merge Planets", "Black Hole", "Last Survivor", "Neon Snake", "Orbit Hop", "Skill Issue", "Ember"],
    },
    {
      id: "bakkal", name: "Bakkal", genre: "Corner Shop Sim · Working title", accent: "#ffba54", icon: "ic_bakkal.webp", bg: "r_bakkal.webp",
      tagline: "Run the neighborhood corner shop.",
      desc: "Open the shutters of a little corner shop on a warm, hand-drawn street. Serve the regulars, give the right change, keep the shelves stocked and grow your reputation one neighbor at a time.",
      chips: ["In development", "Hand-drawn art", "Neighborhood stories"],
      shots: ["s_bk1.webp", "s_bk2.webp", "s_bk3.webp"], play: "",
    },
  ],
  gallery: [
    ["r_akim.webp", "Glowline"], ["r_blueriver.webp", "Blue's River"], ["r_blockbolt.webp", "BlockBolt"], ["r_sunward.webp", "Sunward"],
    ["r_goomix.webp", "GOOMIX"], ["r_tinyarcade.webp", "Tiny Arcade"], ["r_bakkal.webp", "Bakkal — Coming soon"], ["r_charge.webp", "War Games — The Charge"], ["r_duel.webp", "War Games — The Duel"],
    ["r_gunfight.webp", "War Games — Age of Fire"], ["r_victory.webp", "War Games — Victory"],
  ],
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const mobile = window.matchMedia("(max-width: 900px)").matches || window.matchMedia("(hover: none)").matches;
// real gameplay loops play inside the phones, unless the visitor asked for less motion or less data
const useClips = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !(navigator.connection && navigator.connection.saveData);
const R = (f) => (window.innerWidth <= 900 ? f.replace(".webp", "_m.webp") : f);  // phones get the lighter renders
gsap.registerPlugin(ScrollTrigger);
document.body.classList.add("is-loading");
$("#year").textContent = new Date().getFullYear();
// Turkish copy goes in before anything is built or split into words
applyStatic();
if (isTR) {
  CONFIG.games.forEach((g) => Object.assign(g, GAMES_TR[g.id] || {}));
  CONFIG.gallery = CONFIG.gallery.map(([img, cap]) => [img, CAPTIONS_TR[cap] || cap]);
}
const fastReturn = takeFastReturn();  // set when the visitor just switched language

/* ---------- build content ---------- */
function gameHTML(g, i) {
  const store = g.play
    ? `<a class="btn btn--store magnetic" href="${g.play}" target="_blank" rel="noopener"><span>&#9654;&nbsp; ${L("Get it on Google Play", "Google Play'den indir")}</span></a>`
    : `<span class="btn btn--soon"><span>${L("Coming soon", "Çok yakında")}</span></span>`;
  const clip = useClips && g.clip;
  const minis = g.minis ? `<ul class="game__minis" aria-label="${L(`The ${g.minis.length} games in ${g.name}`, `${g.name} içindeki ${g.minis.length} oyun`)}">${g.minis.map((m, k) => `<li><b>${String(k + 1).padStart(2, "0")}</b>${m}</li>`).join("")}</ul>` : "";
  return `
  <article class="game${clip ? " has-clip" : ""}" id="game-${g.id}" style="--accent:${g.accent}">
    <div class="game__bg" data-bg="assets/img/${R(g.bg)}"></div>
    <div class="game__shade"></div>
    <div class="game__num">0${i + 1}</div>
    <div class="game__inner">
      <div class="game__text">
        <img class="game__icon" src="assets/img/${g.icon}" alt="${g.name} ${L("icon", "simgesi")}" loading="lazy">
        <p class="game__genre">${g.genre}</p>
        <h3 class="game__title" lang="en">${g.name}</h3>
        <p class="game__tag">${g.tagline}</p>
        <div class="game__chips">${g.chips.map((c) => `<span class="chip">${c}</span>`).join("")}</div>
        ${minis}
        ${store}
      </div>
      <div class="phone-wrap">
        <div class="orb"></div>
        <div class="phone-tilt">
          <div class="phone tilt">
            <div class="phone__screen">${clip ? `<video class="phone__vid" muted loop playsinline preload="none" poster="assets/img/p_${g.clip}.webp" data-src="assets/video/games/v_${g.clip}.mp4" aria-label="${g.name} ${L("gameplay", "oynanışı")}"></video>` : ""}${g.shots.map((s, k) => `<img src="assets/img/${s}" alt="${g.name} ${L("screenshot", "ekran görüntüsü")} ${k + 1}" loading="lazy" class="${k === 0 ? "is-on" : ""}">`).join("")}</div>
            <div class="phone__shine"></div>
          </div>
        </div>
        ${clip ? `<p class="phone__live"><i></i>${L("Live gameplay", "Canlı oynanış")}</p>` : `<div class="phone__dots">${g.shots.map((_, k) => `<i class="${k === 0 ? "is-on" : ""}"></i>`).join("")}</div>`}
      </div>
    </div>
  </article>`;
}
$("#gameList").innerHTML = CONFIG.games.map(gameHTML).join("");
$("#galleryTrack").innerHTML = CONFIG.gallery
  .map(([img, cap]) => `<figure class="shot tilt"><img src="assets/img/${R(img)}" alt="${cap}" loading="lazy"><figcaption${cap.includes("—") ? "" : ' lang="en"'}>${cap}</figcaption></figure>`)
  .join("");

// split headings into words
$$(".split").forEach((el) => {
  el.innerHTML = el.innerHTML
    .split(/(<br\s*\/?>)/)
    .map((part) => (part.startsWith("<br") ? part : part.split(/\s+/).filter(Boolean).map((w) => `<span class="w"><span>${w}</span></span>`).join(" ")))
    .join("");
});
$$(".words").forEach((el) => {
  el.innerHTML = el.textContent.split(/\s+/).map((w) => `<span class="wd">${w}</span>`).join(" ");
});

/* gameplay loops: load when their phone comes near, play only while it is on screen */
{
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.src) { v.src = v.dataset.src; v.preload = "auto"; }
      v.play().catch(() => {});
    } else if (!v.paused) v.pause();
  }), { threshold: 0.2 });
  $$(".phone__vid").forEach((v) => io.observe(v));
}

/* 4K backgrounds load only when their section comes near */
{
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.style.backgroundImage = `url(${e.target.dataset.bg})`;
    io.unobserve(e.target);
  }), { rootMargin: "120% 0px" });
  $$(".game__bg[data-bg]").forEach((el) => io.observe(el));
}

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
window.lenis = lenis;
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    e.preventDefault();
    if (document.body.classList.contains("menu-open")) setMenu(false);
    lenis.scrollTo(id === "#top" ? 0 : id, { duration: 1.6, offset: id === "#games" ? -10 : 0 });
  })
);

/* ---------- crossing bands: drift, speed up and lean with the scroll velocity ---------- */
{
  const tracks = $$(".band__track").map((el) => ({ el, dir: +el.dataset.dir, x: 0 }));
  let vel = 0, lean = 0;
  lenis.on("scroll", (e) => (vel = e.velocity || 0));
  gsap.ticker.add((time, dt) => {
    lean += (Math.max(-12, Math.min(12, vel * 0.6)) - lean) * 0.1;
    const boost = 1 + Math.min(12, Math.abs(vel) * 0.5);
    const scrollDir = vel < -0.1 ? -1 : 1;
    tracks.forEach((t) => {
      const half = t.el.scrollWidth / 2 || 1;
      t.x += t.dir * scrollDir * boost * dt * 0.06;
      t.x = ((t.x % half) - half) % half;
      t.el.style.transform = `translate3d(${t.x}px,0,0) skewX(${-t.dir * lean}deg)`;
    });
    vel *= 0.92;
  });
}

/* ---------- nav ---------- */
ScrollTrigger.create({ start: 80, onUpdate: (s) => $("#nav").classList.toggle("is-solid", s.scroll() > 80) });
function setMenu(open) {
  document.body.classList.toggle("menu-open", open);
  $("#burger").setAttribute("aria-expanded", open);
  $("#burger").setAttribute("aria-label", open ? L("Close menu", "Menüyü kapat") : L("Open menu", "Menüyü aç"));
  $("#mnav").setAttribute("aria-hidden", !open);
  open ? lenis.stop() : lenis.start();
}
$("#burger").addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
addEventListener("resize", () => innerWidth > 900 && setMenu(false));

/* ---------- 3D hero ---------- */
let forge = null;
let introDone = false;  // the loader may finish before the 3D scene is ready
const forgeReady = new Promise((r) => setTimeout(r, 60))  // let the loader paint first
  .then(() => import("./forge3d.js?v=19"))
  .then((m) => m.initForge($("#forge"), { mobile }))
  .then((f) => {
    forge = f;
    if (introDone) forge.play(revealHero);
  })
  .catch((err) => {
    console.warn("3D hero unavailable:", err);
    document.documentElement.classList.add("no-webgl");
  });
ScrollTrigger.create({ trigger: "#hero", start: "top top", end: "bottom top", onUpdate: (s) => forge && forge.setScroll(s.progress) });

/* ---------- loader ---------- */
const shown = { v: 0 };
function showProgress(p) {
  gsap.to(shown, { v: p, duration: 0.6, ease: "power2.out", overwrite: true, onUpdate() {
    const v = Math.round(shown.v);
    if (!$("#loaderPct")) return;  // the loader may already be gone
    $("#loaderPct").textContent = String(v).padStart(3, "0");
    $("#loaderBar").style.width = v + "%";
    // the scan line climbs the logo and reveals its fill as loading advances
    const k = Math.min(1, v / 100);
    const r = $(".loader__reveal");
    if (r) {
      const h = r.height.baseVal.value, y0 = h - 6;
      r.setAttribute("y", String(y0 - k * h));
      $("#loaderScan").style.top = 100 - k * 100 + "%";
      $("#loaderScan").style.opacity = k > 0.02 && k < 0.99 ? 1 : 0;
    }
  } });
}
function runLoader() {
  const imgs = $$("img").filter((i) => i.loading !== "lazy");
  let done = 0;
  const total = imgs.length + 1;
  const bump = () => showProgress(Math.min(100, Math.round((++done / total) * 100)));
  const waits = imgs.map((i) => (i.complete ? (bump(), Promise.resolve()) : new Promise((r) => { i.onload = i.onerror = () => (bump(), r()); })));
  waits.push(forgeReady.then(bump));
  const minTime = new Promise((r) => setTimeout(r, fastReturn != null ? 250 : 1000));  // let the trace finish drawing
  return Promise.all([Promise.race([Promise.all(waits), new Promise((r) => setTimeout(r, 3500))]), minTime]);
}

runLoader().then(() => {
  showProgress(100);
  const tl = gsap.timeline({ delay: 0.15 });
  tl.to(".loader__stroke", { opacity: 0, duration: 0.3 })
    .to("#loaderCore", { scale: 1.12, filter: "brightness(1.8) drop-shadow(0 0 40px rgba(34,211,255,.9))", duration: 0.35, ease: "power2.out" }, 0)
    .to("#loaderCore", { scale: 0.6, opacity: 0, duration: 0.45, ease: "power3.in" }, 0.4)
    .to([".loader__meta", ".loader__bar", ".loader__hud", ".loader__grid"], { opacity: 0, duration: 0.3 }, 0.4)
    .fromTo("#loaderSeam", { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.45, ease: "expo.out" }, 0.75)
    .to(".loader__shutter--top", { yPercent: -101, duration: 1.0, ease: "expo.inOut" }, 1.05)
    .to(".loader__shutter--bot", { yPercent: 101, duration: 1.0, ease: "expo.inOut" }, 1.05)
    .to("#loaderSeam", { opacity: 0, scaleY: 8, duration: 0.6 }, 1.1)
    .add(() => {
      document.body.classList.remove("is-loading");
      lenis.start();
      if (fastReturn) requestAnimationFrame(() => lenis.scrollTo(fastReturn, { immediate: true, force: true }));
      introDone = true;
      if (forge) forge.play(revealHero);
      else setTimeout(revealHero, 300);
    }, 1.2)
    .add(() => $("#loader").remove());
  setupScroll();
});

/* the moment the logo slams together: a flare cuts across the screen, then the title rises */
let heroShown = false;
function revealHero() {
  if (heroShown) return;
  heroShown = true;
  gsap.timeline()
    .fromTo("#heroFlare", { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.55, ease: "expo.out" })
    .to("#heroFlare", { opacity: 0, scaleY: 6, duration: 0.9, ease: "power2.out" }, 0.25)
    .fromTo(".hero__title .w > span", { y: "110%", filter: "blur(8px)" }, { y: 0, filter: "blur(0px)", duration: 1.2, stagger: 0.08, ease: "expo.out" }, 0.35)
    .to(".hero .reveal-up", { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: "power3.out" }, 0.6);
}
setTimeout(() => forge === null && introDone && revealHero(), 4000);  // safety net if the 3D scene never arrives

/* ---------- scroll choreography ---------- */
function revealSplit(sel, trigger) {
  $$(sel).forEach((el) =>
    gsap.to($$(".w > span", el), { y: 0, duration: 1.1, stagger: 0.06, ease: "expo.out", scrollTrigger: { trigger: trigger || el, start: "top 82%" } })
  );
}

function setupScroll() {
  revealSplit(".section-head .split");
  revealSplit(".contact__title");
  $$(".section-head .eyebrow, .gallery__head > *, .tabs").forEach((el) =>
    gsap.from(el, { opacity: 0, y: 30, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } })
  );

  const mm = gsap.matchMedia();

  // games: each one pins, the background pushes in, text rises, the phone turns and flips through screenshots
  mm.add("(min-width: 901px)", () => {
    $$(".game").forEach((sec) => {
      const flip = !sec.classList.contains("has-clip");
      const shots = flip ? $$(".phone__screen img", sec) : [], dots = $$(".phone__dots i", sec);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sec, start: "top top", end: "+=180%", pin: true, scrub: 0.8,
          onUpdate: (s) => {
            if (!shots.length) return;
            const k = Math.min(shots.length - 1, Math.floor(s.progress * shots.length * 0.999));
            shots.forEach((im, i) => im.classList.toggle("is-on", i === k));
            dots.forEach((d, i) => d.classList.toggle("is-on", i === k));
          },
        },
      });
      tl.fromTo($(".game__bg", sec), { scale: 1.25, yPercent: -4 }, { scale: 1.02, yPercent: 4, ease: "none", duration: 1 }, 0)
        .to($$(".game__text > *", sec), { opacity: 1, y: 0, stagger: 0.04, duration: 0.25, ease: "power2.out" }, 0.02)
        .fromTo($(".phone", sec), { rotateY: -55, rotateX: 18, y: 120, opacity: 0 }, { rotateY: -22, rotateX: 8, y: 0, opacity: 1, duration: 0.3, ease: "power2.out" }, 0.05)
        .to($(".phone", sec), { rotateY: 18, rotateX: 4, duration: 0.65, ease: "none" }, 0.35)
        .fromTo($(".game__num", sec), { yPercent: 40 }, { yPercent: -60, ease: "none", duration: 1 }, 0)
        .to($(".game__inner", sec), { opacity: 0, y: -60, duration: 0.12 }, 0.9);
    });

    // gallery: vertical scroll drives a horizontal track; each shot also turns in 3D
    const track = $("#galleryTrack");
    const dist = () => track.scrollWidth - window.innerWidth;
    gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: ".gallery", start: "top top", end: () => "+=" + dist(), pin: ".gallery__pin", scrub: 0.6, invalidateOnRefresh: true },
    });
    $$(".shot").forEach((s) => {
      gsap.fromTo(s, { rotateY: -18 }, { rotateY: 18, ease: "none", scrollTrigger: { trigger: ".gallery", start: "top top", end: () => "+=" + dist(), scrub: true } });
    });
  });
  mm.add("(max-width: 900px)", () => {
    $$(".game").forEach((sec) => {
      gsap.to($$(".game__text > *", sec), { opacity: 1, y: 0, stagger: 0.07, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: sec, start: "top 70%" } });
      if (sec.classList.contains("has-clip")) return;
      const shots = $$(".phone__screen img", sec), dots = $$(".phone__dots i", sec);
      let k = 0;
      setInterval(() => {
        k = (k + 1) % shots.length;
        shots.forEach((im, i) => im.classList.toggle("is-on", i === k));
        dots.forEach((d, i) => d.classList.toggle("is-on", i === k));
      }, 2600);
    });
  });

  // trailer screen tilts up flat as it arrives
  gsap.to(".screen__frame", { rotateX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".screen", start: "top 95%", end: "top 25%", scrub: true } });

  // war: lines appear, backgrounds cycle
  gsap.to(".war__lines p", { opacity: 1, y: 0, stagger: 0.35, duration: 0.8, scrollTrigger: { trigger: ".war", start: "top 55%" } });
  gsap.from(".glitch", { scale: 1.6, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".war", start: "top 60%" } });
  const bgs = $$(".war__bg");
  bgs.forEach((b) => (b.src = R(b.getAttribute("src"))));
  let wi = 0;
  setInterval(() => {
    bgs[wi].classList.remove("is-on");
    wi = (wi + 1) % bgs.length;
    bgs[wi].classList.add("is-on");
  }, 3200);

  // studio: the paragraph lights up word by word, counters roll
  const words = $$(".studio__text .wd");
  ScrollTrigger.create({
    trigger: ".studio__text", start: "top 80%", end: "bottom 45%", scrub: true,
    onUpdate: (s) => words.forEach((w, i) => (w.style.opacity = i / words.length < s.progress ? 1 : 0.14)),
  });
  $$("[data-count]").forEach((el) => {
    const end = +el.dataset.count, suf = el.dataset.suffix || "";
    ScrollTrigger.create({
      trigger: el, start: "top 88%", once: true,
      onEnter: () => gsap.to({ v: 0 }, { v: end, duration: 1.8, ease: "power2.out", onUpdate() { el.textContent = Math.round(this.targets()[0].v) + suf; } }),
    });
  });
  gsap.from(".contact .btn", { scale: 0.6, opacity: 0, duration: 1, ease: "back.out(2)", scrollTrigger: { trigger: ".contact", start: "top 60%" } });
  ScrollTrigger.refresh();
  window.__eonScrollReady = true;
  window.dispatchEvent(new Event("eon:scroll-ready"));
}

/* ---------- promo video ---------- */
const video = $("#trailer");
function startVideo() {
  video.play();
  video.controls = true;
  $("#playBtn").classList.add("is-hidden");
}
$("#playBtn").addEventListener("click", startVideo);
video.addEventListener("ended", () => { video.controls = false; $("#playBtn").classList.remove("is-hidden"); });
document.querySelectorAll("[data-play]").forEach((b) => b.addEventListener("click", () => setTimeout(startVideo, 900)));

/* ---------- contact ---------- */
$("#mailBtn").addEventListener("click", (e) => {
  e.preventDefault();
  if (CONFIG.contactEmail) window.location.href = "mailto:" + CONFIG.contactEmail;
});

/* ---------- cursor, magnetic buttons, 3D tilt ---------- */
if (!mobile) {
  const cur = $("#cursor");
  const pos = { x: innerWidth / 2, y: innerHeight / 2 }, tgt = { ...pos };
  addEventListener("pointermove", (e) => { tgt.x = e.clientX; tgt.y = e.clientY; });
  gsap.ticker.add(() => {
    pos.x += (tgt.x - pos.x) * 0.2;
    pos.y += (tgt.y - pos.y) * 0.2;
    cur.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
  });
  document.addEventListener("pointerover", (e) => cur.classList.toggle("is-hover", !!e.target.closest("a, button, .tilt")));

  $$(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4 });
    });
    b.addEventListener("pointerleave", () => gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, .4)" }));
  });

  $$(".phone-wrap").forEach((w) => {
    // tilt the whole phone (through a wrapper) so the screen never cuts into the body
    const inner = $(".phone-tilt", w);
    w.addEventListener("pointermove", (e) => {
      const r = w.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(inner, { rotateY: x * 14, rotateX: -y * 14, duration: 0.5 });
    });
    w.addEventListener("pointerleave", () => gsap.to(inner, { rotateY: 0, rotateX: 0, duration: 0.8 }));
  });
}
