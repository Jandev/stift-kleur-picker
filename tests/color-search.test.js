const test = require("node:test");
const assert = require("node:assert/strict");
const { tags, matches, subjectFor, paletteScore } = require("../color-search.js");
const markers = require("../markers.json");

const marker = code => markers.find(item => item.code === code);

test("Dutch and English color terms find overlapping purple and lilac families", () => {
  const lavender = marker("83");
  assert.ok(tags(lavender).has("purples"));
  assert.ok(tags(lavender).has("lilac"));
  for (const term of ["paars", "purple", "lila", "lavendel", "lavender", "83"]) {
    assert.ok(matches(lavender, term), term);
  }
  assert.ok(!matches(marker("120"), "lila"));
});

test("brown and black are searchable by Dutch and English names", () => {
  assert.ok(tags(marker("92")).has("browns"));
  assert.ok(matches(marker("92"), "bruin"));
  assert.ok(matches(marker("92"), "brown"));
  assert.ok(tags(marker("120")).has("blacks"));
  assert.ok(matches(marker("120"), "zwart"));
  assert.ok(!matches(marker("120"), "bruin"));
  assert.ok(matches(marker("01"), "rood"));
});

test("light and dark classifications combine with color terms", () => {
  const lavender = marker("145");
  assert.ok(tags(lavender).has("light"));
  assert.ok(matches(lavender, "licht paars"));
  assert.ok(tags(marker("120")).has("dark"));
  assert.ok(matches(marker("120"), "donker zwart"));
  assert.ok(!matches(marker("120"), "licht zwart"));
});

test("all 300 markers have classification and empty search returns all", () => {
  assert.equal(markers.length, 300);
  for (const item of markers) {
    assert.ok(tags(item).size);
    assert.ok(matches(item, ""));
  }
});

test("palette search matches color and shade in one of its markers", () => {
  const palette = { title: "Test", category: "test", markers: [marker("145"), marker("92")] };
  assert.ok(paletteScore(palette, "paars"));
  assert.ok(paletteScore(palette, "licht paars"));
  assert.ok(paletteScore(palette, "bruin"));
  assert.equal(paletteScore(palette, "groen"), 0);
});

test("subject suggestions require distinct markers for each relevant color group", () => {
  const tree = { title: "Test", category: "test", markers: [marker("47"), marker("92")] };
  assert.ok(subjectFor("DENNENBOOM"));
  assert.ok(paletteScore(tree, "dennenboom"));
  assert.ok(paletteScore(tree, "pine tree"));
  assert.equal(paletteScore(tree, "strand"), 0);
  const beach = { title: "Test", category: "test", markers: [marker("70"), marker("35")] };
  assert.ok(paletteScore(beach, "strand"));
  assert.equal(paletteScore(beach, "landschap"), 0);
});

test("partial subject searches find suggestions while typing", () => {
  const tree = { title: "Test", category: "test", markers: [marker("47"), marker("92")] };
  const beach = { title: "Test", category: "test", markers: [marker("70"), marker("35")] };
  for (const term of ["denneb", " DENNENB ", "pine t"]) {
    assert.ok(subjectFor(term), term);
    assert.ok(paletteScore(tree, term), term);
  }
  assert.ok(paletteScore(beach, "str"));
  assert.ok(paletteScore(beach, "s"));
  assert.ok(paletteScore(tree, "s"));
  assert.equal(subjectFor(""), undefined);
  assert.equal(subjectFor("nenboom"), undefined);
  assert.equal(paletteScore(beach, "dennenboom"), 0);
});

test("partial subject searches retain ordinary palette matches", () => {
  const palette = { title: "Pastel", category: "test", markers: [marker("120")] };
  assert.ok(subjectFor("p"));
  assert.ok(paletteScore(palette, "p"));
  assert.ok(paletteScore(palette, "past"));
  assert.ok(paletteScore(palette, "zwa"));
});

test("partial searches include results for every matching full subject", () => {
  const palettes = [
    { title: "Test", category: "test", markers: [marker("47"), marker("92")] },
    { title: "Test", category: "test", markers: [marker("70"), marker("35")] },
    { title: "Test", category: "test", markers: [marker("70"), marker("109")] },
    { title: "Test", category: "test", markers: [marker("120"), marker("145")] }
  ];
  for (const [prefix, full] of [
    ["denne", "dennenboom"],
    ["str", "strand"],
    ["str", "stromend water"],
    ["stro", "stromend water"],
    ["flow", "flowing water"]
  ]) {
    const fullMatches = palettes.filter(palette => paletteScore(palette, full));
    assert.ok(fullMatches.length, full);
    for (const palette of fullMatches) {
      assert.ok(paletteScore(palette, prefix), `${prefix} must include ${full}`);
    }
  }
  assert.equal(paletteScore(palettes[2], "strand"), 0);
  assert.ok(paletteScore(palettes[2], "stromend water"));
});

test("Nukido NK-914 set has 168 unique, valid markers", () => {
  const nukido = require("../markers-nukido.json");
  assert.equal(nukido.length, 168);
  assert.equal(new Set(nukido.map(item => item.code)).size, 168);
  assert.ok(nukido.every(item => /^#[0-9A-F]{6}$/i.test(item.hex) && item.name && item.family));
  assert.ok(nukido.some(item => item.code === "CG0.5") && nukido.some(item => item.code === "366"));
});
