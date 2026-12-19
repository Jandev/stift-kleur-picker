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
