const i18n = {
  nl: {
    palettes: "Paletten", markers: "Alle kleuren", guides: "Stijlgidsen", cards: "Kleurkaarten",
    favorites: "Favorieten", search: "Zoek nummer, naam of kleur…", all: "Alles", favoritesTitle: "Mijn favorieten",
    palettesTitle: "Kleurenpaletten", markersTitle: "Alle markerkleuren", guidesTitle: "Stijlgidsen",
    cardsTitle: "Kleurkaarten", owned: "In bezit", notOwned: "Niet in bezit", compare: "Vergelijk",
    source: "Kleurdata", sourceText: "JoyInk-gegevens voor de DecoTime 300-set",
    paletteNote: "Ontwerpsuggestie voor blik, licht en schaduw",
    test: "Test", ownedOnly: "Alleen in bezit", noResults: "Geen kleuren gevonden",
    noFavorites: "Nog geen favorieten", noFavoritesText: "Tik op het hart bij een palet om het hier te bewaren.",
    family: "Kleurfamilie"
  },
  en: {
    palettes: "Palettes", markers: "All colors", guides: "Style guides", cards: "Color cards",
    favorites: "Favorites", search: "Search number, name or color…", all: "All", favoritesTitle: "My favorites",
    palettesTitle: "Color palettes", markersTitle: "All marker colors", guidesTitle: "Style guides",
    cardsTitle: "Color cards", owned: "Owned", notOwned: "Not owned", compare: "Compare",
    source: "Color data", sourceText: "JoyInk data for the DecoTime 300 set",
    paletteNote: "Design suggestion for highlights, midtones and shadows",
    test: "Test", ownedOnly: "Owned only", noResults: "No colors found",
    noFavorites: "No favorites yet", noFavoritesText: "Tap the heart on a palette to save it here.",
    family: "Color family"
  }
};

const paletteCategories = [
  ["pastel", "Pastel", 20], ["cozy", "Cozy & warm", 20], ["vintage", "Vintage & retro", 20],
  ["nature", "Natuur & botanisch", 20], ["dark", "Donker & sfeervol", 20],
  ["joyful", "Vrolijk & kleurrijk", 20], ["spring", "Lente", 10], ["summer", "Zomer", 10],
  ["autumn", "Herfst", 10], ["winter", "Winter & kerst", 10], ["skin", "Huidtinten", 20],
  ["hair", "Haarkleuren", 20], ["animals", "Dieren & vachten", 30],
  ["materials", "Materialen", 20]
];

const familyLabels = {
  nl: { reds:"Rood", oranges:"Oranje", yellows:"Geel", greens:"Groen", cyans:"Cyaan",
    blues:"Blauw", purples:"Paars", pinks:"Roze", neutrals:"Neutraal" },
  en: { reds:"Red", oranges:"Orange", yellows:"Yellow", greens:"Green", cyans:"Cyan",
    blues:"Blue", purples:"Purple", pinks:"Pink", neutrals:"Neutral" }
};

let markers = [];
let palettes = [];
let view = "palettes";
let language = localStorage.getItem("language") || "nl";
let familyFilter = "all";
let searchQuery = "";
let ownedOnly = false;
let favorites = new Set(JSON.parse(localStorage.getItem("favorites") || "[]"));
let owned = new Set(JSON.parse(localStorage.getItem("owned") || "[]"));

const content = document.getElementById("content");
const searchInput = document.getElementById("searchInput");

function t(key) { return i18n[language][key] || key; }
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function luminance(hex) {
  const rgb = hexToRgb(hex).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
}
function textOn(hex) { return luminance(hex) > .55 ? "light" : ""; }

function seedMarkers(category, index) {
  const familyMap = {
    pastel:["pinks","purples","blues","greens"], cozy:["oranges","yellows","reds","neutrals"],
    vintage:["pinks","purples","browns","greens","neutrals"], nature:["greens","cyans","yellows","browns"],
    dark:["purples","blues","reds","neutrals"], joyful:["reds","oranges","yellows","greens","pinks","blues"],
    spring:["pinks","greens","yellows","purples"], summer:["blues","cyans","yellows","oranges"],
    autumn:["oranges","yellows","reds","neutrals"], winter:["blues","purples","neutrals","cyans"],
    skin:["oranges","reds","pinks","neutrals","yellows"], hair:["oranges","reds","yellows","neutrals","purples"],
    animals:["neutrals","browns","oranges","greens","blues"], materials:["neutrals","oranges","yellows","blues","greens"]
  };
  if (category === "nature") return [];
  const allowed = familyMap[category] || ["reds","oranges","yellows","greens","blues","purples","pinks","neutrals"];
  let pool = markers.filter(m => allowed.includes(m.family));
  if (!pool.length) pool = markers;
  const start = (index * 37 + category.length * 11) % pool.length;
  return [0,1,2].map((_, n) => pool[(start + n * 29 + index) % pool.length]);
}

function makePalettes() {
  const out = [];
  paletteCategories.forEach(([key, name, count]) => {
    for (let i = 0; i < count; i++) {
      let selected = seedMarkers(key, i);
      if (key === "nature" || key === "vintage" || key === "animals" || key === "materials") {
        const pools = {
          nature:["greens","cyans","yellows","neutrals"], vintage:["pinks","purples","oranges","neutrals"],
          animals:["neutrals","oranges","reds","greens"], materials:["neutrals","oranges","blues","greens"]
        };
        selected = pools[key].map((family, n) => {
          const p = markers.filter(m => m.family === family);
          return p[(i * 13 + n * 41) % p.length];
        });
      }
      if (selected.some(Boolean)) {
        const unique = [...new Map(selected.filter(Boolean).map(m => [m.code, m])).values()].slice(0, 4);
        if (unique.length < 3) unique.push(...markers.slice(i * 7, i * 7 + 3 - unique.length));
        out.push({
          id: `${key}-${i + 1}`, category:key, title:`${name} ${i + 1}`,
          markers:[...new Map(unique.map(m => [m.code,m])).values()]
        });
      }
    }
  });
  return out;
}

function applyLanguage() {
  document.documentElement.lang = language;
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll(".language-button").forEach(el => el.textContent = language === "nl" ? "EN" : "NL");
}

function setView(next) {
  view = next;
  document.querySelectorAll("[data-view]").forEach(el => el.classList.toggle("active", el.dataset.view === next));
  document.querySelectorAll(".nav-item, .bottom-item").forEach(el => el.classList.toggle("active", el.dataset.view === next));
  render();
  content.focus({preventScroll:true});
  window.scrollTo({top:0, behavior:"smooth"});
}

function heading(title, count) {
  return `<div class="page-heading"><div><h1>${title}</h1><p>${t("sourceText")}</p></div>${count != null ? `<span class="count-pill">${count}</span>` : ""}</div>`;
}

function paletteCard(palette) {
  const colors = palette.markers.map(m => m.hex).join(",");
  const gradient = `linear-gradient(135deg, ${palette.markers.map((m,i) => `${m.hex} ${i * (100 / palette.markers.length)}%, ${m.hex} ${(i + 1) * (100 / palette.markers.length)}%`).join(",")})`;
  const saved = favorites.has(palette.id);
  return `<article class="palette-card">
    <button class="palette-colors" data-palette="${palette.id}" style="border:0;width:100%;background:${gradient}" aria-label="${palette.title}"></button>
    <div class="palette-info"><button class="palette-text" data-palette="${palette.id}" style="border:0;background:none;color:inherit;text-align:left;padding:0">
      <h2>${palette.title}</h2><p>${palette.markers.map(m => m.code).join(" · ")}</p></button>
      <button class="favorite-button ${saved ? "saved" : ""}" data-favorite="${palette.id}" aria-label="Favoriet">${saved ? "♥" : "♡"}</button></div>
  </article>`;
}

function renderPalettes() {
  const query = searchQuery.toLowerCase();
  const filtered = palettes.filter(p => {
    if (view === "favorites" && !favorites.has(p.id)) return false;
    const hay = `${p.title} ${p.category} ${p.markers.map(m => `${m.code} ${m.name}`).join(" ")}`.toLowerCase();
    return !query || hay.includes(query);
  });
  const title = view === "favorites" ? t("favoritesTitle") : t("palettesTitle");
  content.innerHTML = heading(title, filtered.length) +
    (filtered.length ? `<div class="palette-grid">${filtered.map(paletteCard).join("")}</div>` :
      `<div class="empty"><h2>${t("noFavorites")}</h2><p>${t("noFavoritesText")}</p></div>`);
}

function markerCard(m) {
  const isOwned = owned.has(m.code);
  return `<button class="marker-card ${textOn(m.hex)}" data-marker="${m.code}" style="background:${m.hex}">
    <code>${m.code}</code><span><strong>${m.name}</strong><small>${m.hex} · ${isOwned ? t("owned") : t("notOwned")}</small></span>
  </button>`;
}

function renderMarkers() {
  const query = searchQuery.toLowerCase();
  const filtered = markers.filter(m => {
    if (familyFilter !== "all" && m.family !== familyFilter) return false;
    if (ownedOnly && !owned.has(m.code)) return false;
    return !query || `${m.code} ${m.name} ${m.hex} ${m.family}`.toLowerCase().includes(query);
  });
  const families = ["all","reds","oranges","yellows","greens","cyans","blues","purples","pinks","neutrals"];
  content.innerHTML = heading(t("markersTitle"), filtered.length) +
    `<div class="filter-row">${families.map(f => `<button class="chip ${familyFilter === f ? "active" : ""}" data-family="${f}">${f === "all" ? t("all") : familyLabels[language][f]}</button>`).join("")}
    <button class="chip ${ownedOnly ? "active" : ""}" data-owned-filter>${t("ownedOnly")}</button></div>` +
    (filtered.length ? `<div class="marker-grid">${filtered.map(markerCard).join("")}</div>` :
      `<div class="empty"><h2>${t("noResults")}</h2></div>`);
}

function renderGuides() {
  const guides = language === "nl" ? [
    ["Van licht naar donker", ["Start met de lichtste kleur.", "Neem per laag meer van de schaduwtoon.", "Gebruik een kleurloze blender of kleinste kleurwaarde tussen lagen."]],
    ["Huidtinten", ["Bouw huid op met licht, middentint en subtiele schaduw.", "Gebruik roze en oranje voor zachte warme tonen.", "Test grijze violetten voor koele schaduw."]],
    ["Haar", ["Kies 3–5 verwante waarden.", "Maak lange overgangen met het middenstuk.", "Reserveer het donkerste accent voor haarpunten."]],
    ["Water en lucht", ["Werk van licht naar diep.", "Laat kleine witte of lichtblauwe plekken open.", "Herhaal één koele schaduwtoon voor samenhang."]],
    ["Bladeren", ["Meng warm geelgroen met koud blauwgroen.", "Gebruik contrastrijke donkergroene accenten.", "Varieer vanuit één gemeenschappelijke groenfamilie."]],
    ["Metalen en grijs", ["Leg een neutrale basis.", "Maak afwisselend warme en koele reflecties.", "Gebruik schone randjes voor glans."]]
  ] : [
    ["Light to dark", ["Start with the lightest color.", "Use more shadow color with each layer.", "Use a colorless blender or the smallest value step between layers."]],
    ["Skin tones", ["Build skin with light, midtone and subtle shadow.", "Use pink and orange for soft warm tones.", "Test gray violets for cool shadow."]],
    ["Hair", ["Choose 3–5 related values.", "Create long transitions with the midtone.", "Keep the darkest accent for tips and overlaps."]],
    ["Water and sky", ["Work from light to deep.", "Leave small white or pale blue areas open.", "Repeat one cool shadow tone for unity."]],
    ["Leaves", ["Blend warm yellow-green with cool blue-green.", "Use contrasting dark green accents.", "Vary within one shared green family."]],
    ["Metal and gray", ["Lay down a neutral base.", "Alternate warm and cool reflections.", "Keep clean edges for highlights."]]
  ];
  content.innerHTML = heading(t("guidesTitle")) +
    `<div class="guide-grid">${guides.map(([title,steps]) => `<article class="guide-card"><h2>${title}</h2><p>${t("paletteNote")}</p>
      <ol class="steps">${steps.map((step,i) => `<li><span class="step-number">${i+1}</span><span>${step}</span></li>`).join("")}</ol></article>`).join("")}</div>`;
}

function renderCards() {
  const query = searchQuery.toLower ? searchQuery.toLower : searchQuery;
  const filtered = markers.filter(m => ownedOnly ? owned.has(m.code) : true).filter(m => {
    return !query || `${m.code} ${m.name}`.toLowerCase().includes(query.toLowerCase());
  }).slice(0, ownedOnly ? 300 : 60);
  content.innerHTML = heading(t("cardsTitle"), filtered.length) +
    `<div class="filter-row"><button class="chip ${ownedOnly ? "active" : ""}" data-owned-filter>${t("ownedOnly")}</button></div>` +
    `<div class="card-list">${filtered.map(m => `<article class="color-card">
      <div class="color-card-swatch" style="background:${m.hex}"></div>
      <div class="color-card-body">
        <div><h2 style="margin:0">${m.code} · ${m.name}</h2><p style="margin:5px 0;color:var(--muted)">${m.hex}</p></div>
        ${[1,2,3].map(n => `<div class="test-box">${n}×</div>`).join("")}
      </div></article>`).join("")}</div>`;
}

function render() {
  applyLanguage();
  if (view === "palettes" || view === "favorites") renderPalettes();
  if (view === "markers") renderMarkers();
  if (view === "guides") renderGuides();
  if (view === "cards") renderCards();
}

function openMarker(code) {
  const m = markers.find(x => x.code === code);
  if (!m) return;
  const similar = markers.filter(x => x.code !== code).sort((a,b) => colorDistance(m,a) - colorDistance(m,b)).slice(0,6);
  const dialog = document.getElementById("markerDialog");
  document.getElementById("markerDialogContent").innerHTML =
    `<div class="dialog-header ${textOn(m.hex)}" style="background:${m.hex}">
      <div><small>${m.code}</small><h2>${m.name}</h2></div><button class="dialog-close" data-close-dialog>×</button>
    </div><div class="dialog-body">
      <div class="detail-row"><div class="detail-box"><small>HEX</small><strong>${m.hex}</strong></div>
      <div class="detail-box"><small>${t("family")}</small><strong>${familyLabels[language][m.family] || m.family}</strong></div></div>
      <div class="filter-row" style="padding:0"><button class="chip" data-toggle-owned="${m.code}">${owned.has(m.code) ? t("owned") : t("notOwned")}</button></div>
      <strong>${t("compare")}</strong>
      <div class="marker-grid" style="grid-template-columns:repeat(3,1fr)">${similar.map(markerCard).join("")}</div>
    </div>`;
  dialog.showModal();
}

function colorDistance(a,b) {
  const ca = hexToRgb(a.hex), cb = hexToRgb(b.hex);
  return (ca[0]-cb[0])**2 + (ca[1]-cb[1])**2 + (ca[2]-cb[2])**2;
}

document.addEventListener("click", event => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) { setView(viewButton.dataset.view); return; }
  const familyButton = event.target.closest("[data-family]");
  if (familyButton) { familyFilter = familyButton.dataset.family; render(); return; }
  const ownedFilter = event.target.closest("[data-owned-filter]");
  if (ownedFilter) { ownedOnly = !ownedOnly; render(); return; }
  const favorite = event.target.closest("[data-favorite]");
  if (favorite) {
    const id = favorite.dataset.favorite;
    favorites.has(id) ? favorites.delete(id) : favorites.add(id);
    localStorage.setItem("favorites", JSON.stringify([...favorites]));
    render();
    return;
  }
  const palette = event.target.closest("[data-palette]");
  if (palette) {
    const p = palettes.find(x => x.id === palette.dataset.palette);
    if (p) openPalette(p);
    return;
  }
  const marker = event.target.closest("[data-marker]");
  if (marker) { openMarker(marker.dataset.marker); return; }
  const toggleOwned = event.target.closest("[data-toggle-owned]");
  if (toggleOwned) {
    const code = toggleOwned.dataset.toggleOwned;
    owned.has(code) ? owned.delete(code) : owned.add(code);
    localStorage.setItem("owned", JSON.stringify([...owned]));
    openMarker(code);
    return;
  }
  if (event.target.closest("[data-close-dialog]")) document.getElementById("markerDialog").close();
});

function openPalette(p) {
  const dialog = document.getElementById("markerDialog");
  document.getElementById("markerDialogContent").innerHTML =
    `<div class="dialog-header" style="background:linear-gradient(135deg,${p.markers.map(m => m.hex).join(",")})">
      <div><small>${p.category}</small><h2>${p.title}</h2></div><button class="dialog-close" data-close-dialog>×</button>
    </div><div class="dialog-body">
      <strong>${p.markers.map(m => `${m.code} · ${m.name}`).join("<br>")}</strong>
      <div class="palette-grid" style="grid-template-columns:repeat(${p.markers.length},1fr)">
        ${p.markers.map(m => markerCard(m)).join("")}
      </div>
    </div>`;
  dialog.showModal();
}

function toggleLanguage() {
  language = language === "nl" ? "en" : "nl";
  localStorage.setItem("language", language);
  render();
}

searchInput.addEventListener("input", () => { searchQuery = searchInput.value.trim(); render(); });
document.querySelectorAll("#languageButton, #languageButtonMobile").forEach(el => el.addEventListener("click", toggleLanguage));
function toggleTheme() {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
}
document.getElementById("themeButton").addEventListener("click", toggleTheme);
document.getElementById("themeButtonMobile").addEventListener("click", toggleTheme);
if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark");

fetch("markers.json").then(r => r.json()).then(data => {
  markers = data;
  palettes = makePalettes();
  render();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
}).catch(() => {
  content.innerHTML = `<div class="empty"><h2>Data kon niet worden geladen</h2><p>Ververs de pagina.</p></div>`;
});
