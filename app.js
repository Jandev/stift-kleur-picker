const i18n = {
  nl: {
    palettes: "Paletten", markers: "Alle kleuren", guides: "Stijlgidsen", cards: "Kleurkaarten",
    favorites: "Favorieten", search: "Zoek nummer, naam of kleur…", all: "Alles", favoritesTitle: "Mijn favorieten",
    palettesTitle: "Kleurenpaletten", markersTitle: "Alle markerkleuren", guidesTitle: "Stijlgidsen",
    cardsTitle: "Kleurkaarten", owned: "In bezit", notOwned: "Niet in bezit", compare: "Vergelijk",
    source: "Kleurdata", brandLabel: "Merk", loading: "Kleuren laden…",
    nukidoSource: "Kleuren geschat op basis van de kleurenkaart op de doos (Nukido NK-914, 168 kleuren)",
    paletteNote: "Ontwerpsuggestie voor blik, licht en schaduw",
    test: "Test", ownedOnly: "Alleen in bezit", noResults: "Geen kleuren gevonden",
    noFavorites: "Nog geen favorieten", noFavoritesText: "Tik op het hart bij een palet om het hier te bewaren.",
    family: "Kleurfamilies", addFavorite: "Bewaar als favoriet", removeFavorite: "Verwijder uit favorieten",
    favoritesHint: "Tik op ♡ bij een palet om het te bewaren op dit apparaat.",
    markerHint: "Kleurindeling is indicatief en gebaseerd op de digitale kleur en naam. Kleuren kunnen in meerdere groepen staan.",
    cardsHint: "Test je stift op papier met 1, 2 en 3 lagen. Vink aan welke proeven je hebt gedaan; dit bewaart geen daadwerkelijke kleur.",
    printCards: "Printbare testkaart (JoyInk)", layer: "laag", layers: "lagen", tested: "getest",
    details: "Bekijk kleur", noMatches: "Geen resultaten gevonden", noMatchesText: "Probeer een andere zoekterm of verwijder een filter.",
    palettesLabel: "Paletten", changeOwned: "Markeer als in bezit", changeNotOwned: "Markeer als niet in bezit",
    digitalHint: "Schermkleuren zijn indicatief; test de echte inkt op papier.",
    paletteSearchHint: "Zoek op een kleur of tint, of probeer ‘dennenboom’, ‘strand’ of ‘landschap’.",
    subjectHint: "Suggesties op basis van aanwezige kleuren, niet handmatig op onderwerp samengesteld.",
    connect: "AI-koppeling", connectTitle: "Koppel met ChatGPT", copy: "Kopieer URL",
    copied: "Gekopieerd", copyFailed: "Kopiëren is niet gelukt. Selecteer de URL en kopieer deze zelf."
  },
  en: {
    palettes: "Palettes", markers: "All colors", guides: "Style guides", cards: "Color cards",
    favorites: "Favorites", search: "Search number, name or color…", all: "All", favoritesTitle: "My favorites",
    palettesTitle: "Color palettes", markersTitle: "All marker colors", guidesTitle: "Style guides",
    cardsTitle: "Color cards", owned: "Owned", notOwned: "Not owned", compare: "Compare",
    source: "Color data", brandLabel: "Brand", loading: "Loading colors…",
    nukidoSource: "Colors estimated from the color chart on the box (Nukido NK-914, 168 colors)",
    paletteNote: "Design suggestion for highlights, midtones and shadows",
    test: "Test", ownedOnly: "Owned only", noResults: "No colors found",
    noFavorites: "No favorites yet", noFavoritesText: "Tap the heart on a palette to save it here.",
    family: "Color families", addFavorite: "Add to favorites", removeFavorite: "Remove from favorites",
    favoritesHint: "Tap ♡ on a palette to save it on this device.",
    markerHint: "Color groups are approximate, based on the digital color and name. Colors can belong to several groups.",
    cardsHint: "Test your marker on paper with 1, 2 and 3 layers. Check off the tests you have done; this does not record the actual color.",
    printCards: "Printable test chart (JoyInk)", layer: "layer", layers: "layers", tested: "tested",
    details: "View color", noMatches: "No results found", noMatchesText: "Try a different search or remove a filter.",
    palettesLabel: "Palettes", changeOwned: "Mark as owned", changeNotOwned: "Mark as not owned",
    digitalHint: "Screen colors are approximate; test the actual ink on paper.",
    paletteSearchHint: "Search for a color or shade, or try ‘pine tree’, ‘beach’ or ‘landscape’.",
    subjectHint: "Suggestions are based on included colors, not hand-curated for the subject.",
    connect: "AI connection", connectTitle: "Connect to ChatGPT", copy: "Copy URL",
    copied: "Copied", copyFailed: "Could not copy. Select and copy the URL manually."
  }
};

const familyLabels = {
  nl: { reds:"Rood", oranges:"Oranje", yellows:"Geel", greens:"Groen", cyans:"Cyaan",
    blues:"Blauw", purples:"Paars", lilac:"Lila", pinks:"Roze", browns:"Bruin",
    blacks:"Zwart", greys:"Grijs", whites:"Wit", neutrals:"Neutraal", light:"Licht", dark:"Donker" },
  en: { reds:"Red", oranges:"Orange", yellows:"Yellow", greens:"Green", cyans:"Cyan",
    blues:"Blue", purples:"Purple", lilac:"Lilac", pinks:"Pink", browns:"Brown",
    blacks:"Black", greys:"Gray", whites:"White", neutrals:"Neutral", light:"Light", dark:"Dark" }
};

const brands = {
  decotime: { name: "DecoTime 300", file: "markers.json", suffix: "",
    source: { nl: "JoyInk-gegevens voor de DecoTime 300-set", en: "JoyInk data for the DecoTime 300 set" } },
  nukido: { name: "Nukido NK-914 (168)", file: "markers-nukido.json", suffix: "-nukido" }
};
let brand = brands[localStorage.getItem("brand")] ? localStorage.getItem("brand") : "decotime";
const storeKey = name => name + brands[brand].suffix;
const loadSet = name => new Set(JSON.parse(localStorage.getItem(storeKey(name)) || "[]"));
const saveSet = (name, set) => localStorage.setItem(storeKey(name), JSON.stringify([...set]));
let markers = [];
let palettes = [];
let loadGeneration = 0;
let loading = false;
let view = "palettes";
let language = localStorage.getItem("language") || "nl";
let familyFilter = "all";
let searchQuery = "";
let ownedOnly = false;
let favorites = loadSet("favorites");
let owned = loadSet("owned");
let testedLayers = loadSet("testedLayers");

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
  return `<div class="page-heading"><div><h1>${title}</h1><p>${brands[brand].source ? brands[brand].source[language] : t("nukidoSource")}</p></div>${count != null ? `<span class="count-pill">${count}</span>` : ""}</div>`;
}

function paletteCard(palette) {
  const gradient = `linear-gradient(135deg, ${palette.markers.map((m,i) => `${m.hex} ${i * (100 / palette.markers.length)}%, ${m.hex} ${(i + 1) * (100 / palette.markers.length)}%`).join(",")})`;
  const saved = favorites.has(palette.id);
  return `<article class="palette-card">
    <button class="palette-colors" data-palette="${palette.id}" style="border:0;width:100%;background:${gradient}" aria-label="${palette.title}"></button>
    <div class="palette-info"><button class="palette-text" data-palette="${palette.id}" style="border:0;background:none;color:inherit;text-align:left;padding:0">
      <h2>${palette.title}</h2><p>${palette.markers.map(m => m.code).join(" · ")}</p></button>
      <button class="favorite-button ${saved ? "saved" : ""}" data-favorite="${palette.id}" aria-label="${saved ? t("removeFavorite") : t("addFavorite")}: ${palette.title}" aria-pressed="${saved}" title="${saved ? t("removeFavorite") : t("addFavorite")}">${saved ? "♥" : "♡"}</button></div>
  </article>`;
}

function renderPalettes() {
  const query = searchQuery.toLowerCase();
  const filtered = palettes
    .filter(p => view !== "favorites" || favorites.has(p.id))
    .map(p => ({ palette: p, score: colorSearch.paletteScore(p, query) }))
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(result => result.palette);
  const title = view === "favorites" ? t("favoritesTitle") : t("palettesTitle");
  content.innerHTML = heading(title, filtered.length) +
    `<p class="hint">${t("favoritesHint")} ${t("paletteSearchHint")}</p>` +
    (colorSearch.subjectFor(query) ? `<p class="hint">${t("subjectHint")}</p>` : "") +
    (filtered.length ? `<div class="palette-grid">${filtered.map(paletteCard).join("")}</div>` :
      `<div class="empty"><h2>${view === "favorites" && !favorites.size ? t("noFavorites") : t("noMatches")}</h2><p>${view === "favorites" && !favorites.size ? t("noFavoritesText") : t("noMatchesText")}</p></div>`);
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
    if (familyFilter !== "all" && !colorSearch.tags(m).has(familyFilter)) return false;
    if (ownedOnly && !owned.has(m.code)) return false;
    return !query || colorSearch.matches(m, query);
  });
  const families = ["all","reds","oranges","yellows","greens","cyans","blues","purples","lilac","pinks","browns","blacks","greys","whites","neutrals","light","dark"];
  content.innerHTML = heading(t("markersTitle"), filtered.length) +
    `<p class="hint">${t("markerHint")} ${t("digitalHint")}</p>` +
    `<div class="filter-row">${families.map(f => `<button class="chip ${familyFilter === f ? "active" : ""}" data-family="${f}" aria-pressed="${familyFilter === f}">${f === "all" ? t("all") : familyLabels[language][f]}</button>`).join("")}
    <button class="chip ${ownedOnly ? "active" : ""}" data-owned-filter aria-pressed="${ownedOnly}">${t("ownedOnly")}</button></div>` +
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
  const filtered = markers.filter(m => (!ownedOnly || owned.has(m.code)) && colorSearch.matches(m, searchQuery));
  content.innerHTML = heading(t("cardsTitle"), filtered.length) +
    `<p class="hint">${t("cardsHint")} ${t("digitalHint")}</p>
    ${brand === "decotime" ? `<p><a href="https://joyink.app/api/marker-sets/770/swatch-card?format=pdf&amp;lang=${language}" target="_blank" rel="noopener noreferrer">${t("printCards")} ↗</a></p>` : ""}` +
    `<div class="filter-row"><button class="chip ${ownedOnly ? "active" : ""}" data-owned-filter aria-pressed="${ownedOnly}">${t("ownedOnly")}</button></div>` +
    (filtered.length ?
    `<div class="card-list">${filtered.map(m => `<article class="color-card">
      <button class="color-card-swatch" data-marker="${m.code}" aria-label="${t("details")}: ${m.code} ${m.name}" style="background:${m.hex}"></button>
      <div class="color-card-body">
        <div><h2 style="margin:0">${m.code} · ${m.name}</h2><p style="margin:5px 0;color:var(--muted)">${m.hex}</p></div>
        ${[1,2,3].map(n => `<label class="test-box"><input type="checkbox" data-tested="${m.code}:${n}" ${testedLayers.has(`${m.code}:${n}`) ? "checked" : ""} aria-label="${m.code}: ${n} ${n === 1 ? t("layer") : t("layers")} ${t("tested")}"><span>${n}×</span></label>`).join("")}
      </div></article>`).join("")}</div>` :
      `<div class="empty"><h2>${t("noMatches")}</h2><p>${t("noMatchesText")}</p></div>`);
}

function renderConnect() {
  const url = `${location.origin}/api/mcp`;
  const nl = language === "nl";
  const steps = nl ? [
    'Open <a href="https://chatgpt.com/plugins" target="_blank" rel="noopener noreferrer">ChatGPT Plugins ↗</a> in je browser. De optie voor eigen MCP-servers is niet voor elk account beschikbaar.',
    'Kies <strong>+</strong> en daarna <strong>Add custom MCP server</strong>. Geef de koppeling een naam, bijvoorbeeld “DecoTime Kleurboek”.',
    'Plak de server-URL hierboven bij <strong>Server URL</strong> en kies <strong>No authentication</strong>.',
    'Lees de waarschuwing van ChatGPT, bevestig deze als je akkoord bent en kies <strong>Create as a plugin</strong>. Controleer de gevonden tools en installeer de plugin.',
    'Typ in een gesprek <strong>@</strong>, selecteer de plugin en vraag bijvoorbeeld: “Gebruik DecoTime Kleurboek en kies een palet voor een mistig bos.”'
  ] : [
    'Open <a href="https://chatgpt.com/plugins" target="_blank" rel="noopener noreferrer">ChatGPT Plugins ↗</a> in your browser. Custom MCP servers are not available on every account.',
    'Select <strong>+</strong>, then <strong>Add custom MCP server</strong>. Give the connection a name, such as “DecoTime Kleurboek”.',
    'Paste the server URL above into <strong>Server URL</strong> and choose <strong>No authentication</strong>.',
    'Read ChatGPT’s warning, acknowledge it if you agree, and select <strong>Create as a plugin</strong>. Review the discovered tools and install the plugin.',
    'In a conversation, type <strong>@</strong>, select the plugin and ask for example: “Use DecoTime Kleurboek to choose a palette for a misty forest.”'
  ];
  content.innerHTML = `<div class="page-heading"><div><h1>${t("connectTitle")}</h1><p>${nl ? "Gebruik je kleurengids in een AI-gesprek." : "Use your color guide in an AI conversation."}</p></div></div>
    <div class="guide-grid">
      <section class="guide-card connection-card">
        <h2>${nl ? "Server-URL" : "Server URL"}</h2>
        <p>${nl ? "Gebruik deze URL bij het toevoegen van de koppeling." : "Use this URL when adding the connection."}</p>
        <div class="copy-row"><input id="mcp-url" readonly value="${url}" aria-label="MCP URL"><button class="chip" data-copy-url>${t("copy")}</button></div>
        <p id="copy-status" role="status"></p>
        <div class="connection-diagram" aria-label="${nl ? "Schematische weergave" : "Schematic illustration"}"><span>ChatGPT</span><b>→</b><span>MCP</span><b>→</b><span>DecoTime</span></div>
        <p>${nl ? "Schematische weergave, geen screenshot." : "Schematic illustration, not a screenshot."}</p>
      </section>
      <section class="guide-card">
        <h2>${nl ? "Zo voeg je de koppeling toe" : "How to add the connection"}</h2>
        <ol class="steps">${steps.map((step, i) => `<li><span class="step-number">${i + 1}</span><span>${step}</span></li>`).join("")}</ol>
      </section>
    </div>
    <p class="hint">${nl ? "De menu's kunnen veranderen of per abonnement en werkruimte verschillen. Deze alleen-lezen server is openbaar en heeft geen toegang tot je lokale favorieten. Wat je met de plugin deelt, kan naar de server worden gestuurd. Een internetverbinding is nodig. De AI maakt een subjectieve keuze uit automatisch samengestelde paletten; kleurwaarden zijn indicatief." : "Menus may change or differ by plan and workspace. This read-only server is public and cannot access your local favorites. Information you share with the plugin may be sent to the server. An internet connection is required. AI makes subjective selections from automatically generated palettes; color values are approximate."}</p>
    <p><a href="https://developers.openai.com/api/docs/guides/custom-mcp-server" target="_blank" rel="noopener noreferrer">${nl ? "Officiële instructies van OpenAI" : "Official OpenAI instructions"} ↗</a></p>`;
}

function render() {
  applyLanguage();
  if (loading) {
    content.innerHTML = `<div class="empty" role="status"><h2>${t("loading")}</h2></div>`;
    return;
  }
  if (view === "palettes" || view === "favorites") renderPalettes();
  if (view === "markers") renderMarkers();
  if (view === "guides") renderGuides();
  if (view === "cards") renderCards();
  if (view === "connect") renderConnect();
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
      <div class="detail-box"><small>${t("family")}</small><strong>${[...colorSearch.tags(m)].map(tag => familyLabels[language][tag]).filter(Boolean).join(", ")}</strong></div></div>
      <p class="hint">${t("digitalHint")}</p>
      <div class="filter-row" style="padding:0"><button class="chip" data-toggle-owned="${m.code}" aria-pressed="${owned.has(m.code)}">${owned.has(m.code) ? t("changeNotOwned") : t("changeOwned")}</button></div>
      <strong>${t("compare")}</strong>
      <div class="marker-grid" style="grid-template-columns:repeat(3,1fr)">${similar.map(markerCard).join("")}</div>
    </div>`;
  if (!dialog.open) dialog.showModal();
}

function colorDistance(a,b) {
  const ca = hexToRgb(a.hex), cb = hexToRgb(b.hex);
  return (ca[0]-cb[0])**2 + (ca[1]-cb[1])**2 + (ca[2]-cb[2])**2;
}

document.addEventListener("click", event => {
  if (event.target.closest("[data-copy-url]")) {
    const field = document.getElementById("mcp-url");
    const status = document.getElementById("copy-status");
    if (!navigator.clipboard) { status.textContent = t("copyFailed"); return; }
    navigator.clipboard.writeText(field.value).then(() => { status.textContent = t("copied"); })
      .catch(() => { status.textContent = t("copyFailed"); });
    return;
  }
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
    saveSet("favorites", favorites);
    render();
    if (document.getElementById("markerDialog").open) {
      const selected = palettes.find(p => p.id === id);
      if (selected) openPalette(selected);
    }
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
    saveSet("owned", owned);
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
      <button class="chip ${favorites.has(p.id) ? "active" : ""}" data-favorite="${p.id}" aria-pressed="${favorites.has(p.id)}">${favorites.has(p.id) ? "♥ " + t("removeFavorite") : "♡ " + t("addFavorite")}</button>
      <strong>${p.markers.map(m => `${m.code} · ${m.name}`).join("<br>")}</strong>
      <div class="palette-grid" style="grid-template-columns:repeat(${p.markers.length},1fr)">
        ${p.markers.map(m => markerCard(m)).join("")}
      </div>
    </div>`;
  if (!dialog.open) dialog.showModal();
}

document.addEventListener("change", event => {
  if (!event.target.matches("[data-tested]")) return;
  const key = event.target.dataset.tested;
  if (event.target.checked) testedLayers.add(key); else testedLayers.delete(key);
  saveSet("testedLayers", testedLayers);
});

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

function loadBrand() {
  const generation = ++loadGeneration;
  loading = true;
  markers = [];
  palettes = [];
  document.getElementById("markerDialogContent").innerHTML = "";
  render();
  return fetch(brands[brand].file).then(r => r.json()).then(data => {
    if (generation !== loadGeneration) return;
    markers = data;
    palettes = paletteData.makePalettes(markers);
    loading = false;
    render();
  }).catch(() => {
    if (generation !== loadGeneration) return;
    loading = false;
    content.innerHTML = `<div class="empty"><h2>Data kon niet worden geladen</h2><p>Ververs de pagina.</p></div>`;
  });
}

const brandSelects = document.querySelectorAll("#brandSelect, #brandSelectMobile");
brandSelects.forEach(select => {
  select.innerHTML = Object.entries(brands).map(([id, b]) => `<option value="${id}">${b.name}</option>`).join("");
  select.value = brand;
  select.addEventListener("change", () => {
    brand = select.value;
    localStorage.setItem("brand", brand);
    brandSelects.forEach(s => { s.value = brand; });
    favorites = loadSet("favorites");
    owned = loadSet("owned");
    testedLayers = loadSet("testedLayers");
    familyFilter = "all";
    document.getElementById("markerDialog").close();
    loadBrand();
  });
});

loadBrand().then(() => {
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
});
