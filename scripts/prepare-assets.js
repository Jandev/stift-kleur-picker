const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const files = [
  "index.html", "styles.css", "app.js", "color-search.js", "palette-data.js",
  "markers.json", "markers-nukido.json", "favicon.svg", "manifest.webmanifest", "staticwebapp.config.json", "sw.js"
];
const site = path.join(root, "site");
const apiData = path.join(root, "api", "generated");
fs.mkdirSync(site, { recursive: true });
fs.mkdirSync(apiData, { recursive: true });
for (const file of files) fs.copyFileSync(path.join(root, file), path.join(site, file));
for (const file of ["markers.json", "markers-nukido.json", "color-search.js", "palette-data.js"]) {
  fs.copyFileSync(path.join(root, file), path.join(apiData, file));
}
