const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const colorSearch = require("../color-search.js");
const paletteData = require("../palette-data.js");
const decotime = require("../markers.json");
const nukido = require("../markers-nukido.json");

function createApp() {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      innerHTML: "", value: "", open: false, listeners: {},
      addEventListener(type, callback) { this.listeners[type] = callback; },
      close() { this.open = false; },
      focus() {},
      classList: { toggle() {}, contains() { return false; } }
    });
    return elements.get(id);
  }
  const selectors = [element("brandSelect"), element("brandSelectMobile")];
  const storage = new Map();
  const requests = [];
  const context = vm.createContext({
    document: {
      getElementById: element,
      querySelectorAll(selector) {
        return selector === "#brandSelect, #brandSelectMobile" ? selectors : [];
      },
      addEventListener() {},
      documentElement: {},
      body: element("body")
    },
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value)
    },
    fetch(file) {
      return new Promise((resolve, reject) => {
        requests.push({ file, resolve: data => resolve({ json: () => Promise.resolve(data) }), reject });
      });
    },
    navigator: {},
    window: { scrollTo() {} },
    colorSearch,
    paletteData
  });
  vm.runInContext(fs.readFileSync(require.resolve("../app.js"), "utf8"), context);
  return {
    requests, storage, element,
    run: source => vm.runInContext(source, context),
    switchBrand(value, mobile = false) {
      const select = selectors[mobile ? 1 : 0];
      select.value = value;
      select.listeners.change();
    }
  };
}

async function settle() {
  await new Promise(resolve => setImmediate(resolve));
}

test("only the latest load can replace markers, palettes, or the current view", async () => {
  const app = createApp();
  app.switchBrand("nukido");
  app.switchBrand("decotime", true);
  assert.deepEqual(app.requests.map(request => request.file), [
    "markers.json", "markers-nukido.json", "markers.json"
  ]);
  app.requests[2].resolve(decotime);
  await settle();
  const currentView = app.element("content").innerHTML;
  const currentPalettes = app.run("JSON.stringify(palettes)");
  app.requests[1].resolve(nukido);
  await settle();
  assert.equal(app.run("markers.length"), 300);
  assert.equal(app.run("JSON.stringify(palettes)"), currentPalettes);
  assert.equal(app.element("content").innerHTML, currentView);
  app.requests[0].reject(new Error("Obsolete request"));
  await settle();
  assert.equal(app.element("content").innerHTML, currentView);
});

test("switching brands removes old cards and dialog controls throughout loading", async () => {
  const app = createApp();
  app.requests[0].resolve(decotime);
  await settle();
  app.run('setView("cards")');
  assert.match(app.element("content").innerHTML, /data-tested="19:1"/);
  app.element("markerDialog").open = true;
  app.element("markerDialogContent").innerHTML = '<button data-toggle-owned="19"></button>';
  app.switchBrand("nukido");
  assert.equal(app.run("markers.length"), 0);
  assert.equal(app.run("palettes.length"), 0);
  assert.equal(app.element("markerDialog").open, false);
  assert.equal(app.element("markerDialogContent").innerHTML, "");
  for (const action of ['render()', 'toggleLanguage()', 'setView("markers")', 'setView("favorites")', 'setView("cards")']) {
    app.run(action);
    assert.match(app.element("content").innerHTML, /role="status"/);
    assert.doesNotMatch(app.element("content").innerHTML, /data-tested|data-marker|data-favorite|data-toggle-owned/);
  }
  assert.equal(app.storage.has("testedLayers-nukido"), false);
  app.requests[1].resolve(nukido);
  await settle();
  assert.equal(app.run("markers.length"), 168);
  assert.match(app.element("content").innerHTML, /data-tested="CG0.5:1"/);
  assert.doesNotMatch(app.element("content").innerHTML, /data-tested="19:1"/);
});

test("a current load failure stays visible when a superseded request succeeds", async () => {
  const app = createApp();
  app.switchBrand("nukido");
  app.requests[1].reject(new Error("Current request"));
  await settle();
  const errorView = app.element("content").innerHTML;
  assert.match(errorView, /Data kon niet worden geladen/);
  app.requests[0].resolve(decotime);
  await settle();
  assert.equal(app.element("content").innerHTML, errorView);
  assert.equal(app.run("markers.length"), 0);
  assert.equal(app.run("palettes.length"), 0);
});

test("obsolete success and error callbacks cannot end the latest loading state", async () => {
  const app = createApp();
  app.switchBrand("nukido");
  app.switchBrand("decotime");
  app.requests[0].resolve(decotime);
  await settle();
  assert.equal(app.run("markers.length"), 0);
  assert.equal(app.run("palettes.length"), 0);
  assert.match(app.element("content").innerHTML, /role="status"/);
  app.requests[1].reject(new Error("Obsolete request"));
  await settle();
  assert.match(app.element("content").innerHTML, /role="status"/);
  app.requests[2].resolve(decotime);
  await settle();
  assert.equal(app.run("markers.length"), 300);
  assert.doesNotMatch(app.element("content").innerHTML, /role="status"/);
});
