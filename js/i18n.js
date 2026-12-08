// English / Türkçe. English lives in the HTML and the scripts; this file holds the Turkish copy.
// The choice is remembered; ?lang=tr or ?lang=en in the address forces one. Visitors whose browser speaks Turkish
// start in Turkish.
const KEY = "eonforge-lang";
const q = new URLSearchParams(location.search).get("lang");
let saved = null;
try { saved = localStorage.getItem(KEY); } catch (e) { /* private mode */ }
export const lang = q === "tr" || q === "en" ? q : saved || ((navigator.language || "").toLowerCase().startsWith("tr") ? "tr" : "en");
export const isTR = lang === "tr";
document.documentElement.lang = lang;

/** pick the English or the Turkish string */
export const L = (en, tr) => (isTR ? tr : en);

const STATIC_TR = {
  "nav.games": "Oyunlar",
  "nav.gallery": "Galeri",
  "nav.trailer": "Fragman",
  "nav.war": "Savaş Oyunları",
  "nav.studio": "Stüdyo",
  "nav.contact": "İletişim",
  "nav.cta": "Bize ulaşın",
  "loader.label": "Hazırlanıyor",
  "hero.eyebrow": "Bağımsız Oyun Stüdyosu",
  "hero.title": "Meraklı zihinler için<br>ateşte doğan oyunlar",
  "hero.sub": "Karanlığa karşı neon savaşlar. Akıntıya karşı minik bir balık. Zihnini büken bulmacalar, sallanan kuleler, boya gibi karışan renkler ve on üç minik arcade oyunu — hepsi elde şekillendi.",
  "hero.explore": "Oyunlarımızı keşfet",
  "hero.watch": "&#9654;&nbsp; Tanıtımı izle",
  "hero.scroll": "Kaydır",
  "games.eyebrow": "Dünyalarımız",
  "games.title": "19 oyun.<br>Tek ocak.",
  "gallery.eyebrow": "3D'de şekillendi",
  "gallery.title": "Ocaktan çıkanlar",
  "trailers.eyebrow": "İzle",
  "trailers.title": "Ocak<br>iş başında",
  "promo.lead": "Bazı oyunlar yapılır. Bizimkiler ateşte dövülür. Örsümüzdeki her dünyada yarım dakikalık bir yolculuk: Glowline, Blue's River, BlockBolt, Sunward, GOOMIX, Tiny Arcade'in on üç oyunu ve sıradaki projemiz olan mahalle bakkalı.",
  "promo.note": "Dikey kurgu &middot; telefonlar için &middot; sesi aç",
  "war.eyebrow": "Ocakta sırada",
  "war.soon": "Çok yakında",
  "war.l1": "Çelik çağından…",
  "war.l2": "…ateş çağına.",
  "war.l3": "Yalnızca en cesurlar hayatta kalır.",
  "studio.eyebrow": "Stüdyo",
  "studio.text": "Eon Forge, her oyunu elde şekillendiren bağımsız bir stüdyo — kodu, çizimi, sesi. Başlaması kolay, bırakması zor oyunlar yapıyoruz; her yaştan oyuncu için.",
  "stat.games": "oyun üretildi",
  "stat.levels": "BlockBolt bölümü",
  "stat.fish": "açılacak balık",
  "stat.minis": '<span lang="en">Tiny Arcade</span> oyunu',
  "contact.eyebrow": "Bize ulaşın",
  "contact.title": "Birlikte harika<br>bir şey yaratalım",
  "contact.btn": "Bize yazın",
  "footer.rights": "Tüm hakları saklıdır.",
  "footer.top": "Başa dön ↑",
};
const ARIA_TR = {
  "aria.play": "Eon Forge tanıtımını oynat",
  "aria.menu": "Menüyü aç",
  "aria.lang": "Dil",
};

/** Turkish copy for the game chapters (merged over the English CONFIG in main.js) */
export const GAMES_TR = {
  glowline: {
    genre: "Neon Hayatta Kalma",
    tagline: "Işığını neon uzayda canlı tut.",
    chips: ["10 silah, 10 evrim", "4 dev boss", "24 bölümlük hikâye"],
  },
  river: {
    genre: "Arcade Yüzme",
    tagline: "Akıntıya karşı yüz. Ye. Büyü. Masayı devir.",
    chips: ["5 büyüme evresi", "30 balık", "Ücretsiz"],
  },
  blockbolt: {
    genre: "Kaydırmalı Blok Bulmaca",
    tagline: "Kırmızı bloğu kurtar.",
    chips: ["500 bölüm", "Günlük bulmaca", "Sprint ve Zen modları"],
  },
  sunward: {
    genre: "Kule Yığma",
    tagline: "Tek dokunuş. Sonsuz kule.",
    chips: ["Tek dokunuşla oyna", "3 dünya", "Sallanan fizik"],
  },
  goomix: {
    genre: "Renk Karıştır ve Birleştir",
    tagline: "Kırmızı + sarı = ?",
    chips: ["Keşfedilecek 13 renk", "Günlük karışım", "Sevimli damla kostümleri"],
  },
  tinyarcade: {
    genre: "13 Mini Oyun",
    tagline: "On üç oyun. Tek minik uygulama.",
    chips: ["13 oyun", "Tek başparmakla oyna", "Sonsuz rekorlar"],
  },
  bakkal: {
    genre: "Bakkal Simülasyonu · Çalışma adı",
    tagline: "Mahallenin bakkalını sen işlet.",
    chips: ["Geliştiriliyor", "Elle çizilmiş grafikler", "Mahalle hikâyeleri"],
  },
};

export const CAPTIONS_TR = {
  "Bakkal — Coming soon": "Bakkal — Çok yakında",
  "War Games — The Charge": "Savaş Oyunları — Hücum",
  "War Games — The Duel": "Savaş Oyunları — Düello",
  "War Games — Age of Fire": "Savaş Oyunları — Ateş Çağı",
  "War Games — Victory": "Savaş Oyunları — Zafer",
};

/** swap the page's own text to Turkish; runs before anything splits headings into words */
export function applyStatic() {
  if (isTR) {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const v = STATIC_TR[el.dataset.i18n];
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const v = ARIA_TR[el.dataset.i18nAria];
      if (v != null) el.setAttribute("aria-label", v);
    });
    document.title = "Eon Forge — Bağımsız Mobil Oyun Stüdyosu | Glowline, Blue's River, BlockBolt, Sunward, GOOMIX";
    const d = document.querySelector('meta[name="description"]');
    if (d) d.content = "Eon Forge bağımsız bir mobil oyun stüdyosu: Glowline: Neon Survivor, Blue's River, BlockBolt kaydırmalı blok bulmacası, Sunward kule yığma, GOOMIX renk birleştirme bulmacası ve 13 mini oyunlu Tiny Arcade. Yeni tanıtımı izleyin.";
  }
  // language switch: remember the choice, reload quickly and come back to the same spot
  document.querySelectorAll("[data-lang]").forEach((b) => {
    b.classList.toggle("is-on", b.dataset.lang === lang);
    b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    b.addEventListener("click", () => {
      if (b.dataset.lang === lang) return;
      try {
        localStorage.setItem(KEY, b.dataset.lang);
        sessionStorage.setItem("eonforge-fast", String(Math.round(window.scrollY)));
      } catch (e) { /* storage blocked: the ?lang= link below still works */ }
      const u = new URL(location.href);
      u.searchParams.set("lang", b.dataset.lang);
      location.replace(u.toString());
    });
  });
}

/** scroll position to return to after a language switch (null on a normal visit) */
export function takeFastReturn() {
  try {
    const v = sessionStorage.getItem("eonforge-fast");
    sessionStorage.removeItem("eonforge-fast");
    return v == null ? null : +v;
  } catch (e) {
    return null;
  }
}
