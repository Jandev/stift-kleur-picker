const { McpServer, createMcpHandler, originValidationResponse } = require("@modelcontextprotocol/server");
const { z } = require("zod/v4");
const decotimeMarkers = require("../generated/markers.json");
const nukidoMarkers = require("../generated/markers-nukido.json");
const { makePalettes } = require("../generated/palette-data.js");
const { matches, paletteScore } = require("../generated/color-search.js");

const sets = {
  decotime: {
    name: "DecoTime 300", markers: decotimeMarkers, palettes: makePalettes(decotimeMarkers),
    source: "https://joyink.app/nl/markers/sets/decotime-twinmarkers-300-stuks-koffer-770",
    note: "Digital colors are approximate; test physical ink. Palettes are automatically generated, not curated or verified for a subject. Marker data is from JoyInk and has not been independently verified with the manufacturer."
  },
  nukido: {
    name: "Nukido NK-914 (168)", markers: nukidoMarkers, palettes: makePalettes(nukidoMarkers),
    source: "Nukido NK-914 alcohol markers, 168 colors",
    note: "Digital colors are approximate estimates taken from the color chart on the box or from the DecoTime equivalent with the same number; test physical ink. Palettes are automatically generated, not curated or verified for a subject."
  }
};
const brandSchema = z.enum(["decotime", "nukido"]).default("decotime")
  .describe("Marker brand/set. Only set to nukido when the user explicitly asks for Nukido (NK-914, 168 colors); otherwise omit to use decotime (DecoTime 300).");
const pagination = {
  offset: z.number().int().min(0).max(10000).default(0).describe("Zero-based offset"),
  limit: z.number().int().min(1).max(50).default(25).describe("Maximum items to return")
};
const querySchema = z.string().trim().max(100).default("").describe("Optional exact search, number, name, color or supported subject. For other subjects browse palettes and choose by colors.");

function result(brand, data) {
  const { source, note, name } = sets[brand];
  return { content: [{ type: "text", text: JSON.stringify({ brand, set: name, source, note, ...data }) }] };
}

function page(items, offset, limit) {
  return { total: items.length, offset, nextOffset: offset + limit < items.length ? offset + limit : null, items: items.slice(offset, offset + limit) };
}

function createServer() {
  const server = new McpServer(
    { name: "decotime-kleurboek", version: "1.0.0" },
    { instructions: "Read-only marker and palette reference for DecoTime 300 (default) and Nukido NK-914 (168 colors, only when the user explicitly asks for it via the brand parameter). Digital swatches are approximate. Palettes are automatically generated and may not suit their category; assess colors yourself and recommend paper tests. No access to personal favorites." }
  );
  const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

  server.registerTool("list_palettes", {
    description: "Use to browse actual DecoTime palettes and choose colors for any requested subject. Search supports color names and a few topics only; for other subjects omit query and inspect pages. Results are suggestions, not curated subject matches.",
    inputSchema: z.object({ brand: brandSchema, query: querySchema, ...pagination }),
    annotations
  }, async ({ brand, query, offset, limit }) => {
    const items = sets[brand].palettes.map(palette => ({ palette, score: paletteScore(palette, query) }))
      .filter(item => item.score > 0).sort((a, b) => b.score - a.score).map(item => item.palette);
    return result(brand, page(items, offset, limit));
  });

  server.registerTool("get_palette", {
    description: "Look up a palette by the stable ID returned by list_palettes.",
    inputSchema: z.object({ brand: brandSchema, id: z.string().min(1).max(80).describe("Palette identifier, for example pastel-1") }),
    annotations
  }, async ({ brand, id }) => {
    const palette = sets[brand].palettes.find(item => item.id === id);
    return palette ? result(brand, { palette }) : { isError: true, content: [{ type: "text", text: "Palette not found." }] };
  });

  server.registerTool("list_markers", {
    description: "Find or browse markers (DecoTime 300 by default) by number, English name, Dutch or English color, and light/dark. Returns their approximate digital swatches.",
    inputSchema: z.object({ brand: brandSchema, query: querySchema, ...pagination }),
    annotations
  }, async ({ brand, query, offset, limit }) => result(brand, page(sets[brand].markers.filter(marker => matches(marker, query)), offset, limit)));

  server.registerTool("get_marker", {
    description: "Look up one marker using its exact number or code, such as 01 or WG9.",
    inputSchema: z.object({ brand: brandSchema, code: z.string().trim().min(1).max(16).describe("Exact marker code") }),
    annotations
  }, async ({ brand, code }) => {
    const marker = sets[brand].markers.find(item => item.code.toLowerCase() === code.toLowerCase());
    return marker ? result(brand, { marker }) : { isError: true, content: [{ type: "text", text: "Marker not found." }] };
  });
  return server;
}

const handler = createMcpHandler(createServer, { maxRequestBodySize: 16384 });

async function handle(request) {
  const rejected = originValidationResponse(request, [
    "proud-tree-061f85d03.3.azurestaticapps.net", "localhost", "127.0.0.1"
  ]);
  if (rejected) return rejected;
  return handler.fetch(request);
}

module.exports = { createServer, handle };
