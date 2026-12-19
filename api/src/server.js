const { McpServer, createMcpHandler, originValidationResponse } = require("@modelcontextprotocol/server");
const { z } = require("zod/v4");
const markers = require("../generated/markers.json");
const { makePalettes } = require("../generated/palette-data.js");
const { matches, paletteScore } = require("../generated/color-search.js");

const palettes = makePalettes(markers);
const source = "https://joyink.app/nl/markers/sets/decotime-twinmarkers-300-stuks-koffer-770";
const note = "Digital colors are approximate; test physical ink. Palettes are automatically generated, not curated or verified for a subject. Marker data is from JoyInk and has not been independently verified with the manufacturer.";
const pagination = {
  offset: z.number().int().min(0).max(10000).default(0).describe("Zero-based offset"),
  limit: z.number().int().min(1).max(50).default(25).describe("Maximum items to return")
};
const querySchema = z.string().trim().max(100).default("").describe("Optional exact search, number, name, color or supported subject. For other subjects browse palettes and choose by colors.");

function result(data) {
  return { content: [{ type: "text", text: JSON.stringify({ source, note, ...data }) }] };
}

function page(items, offset, limit) {
  return { total: items.length, offset, nextOffset: offset + limit < items.length ? offset + limit : null, items: items.slice(offset, offset + limit) };
}

function createServer() {
  const server = new McpServer(
    { name: "decotime-kleurboek", version: "1.0.0" },
    { instructions: "Read-only DecoTime 300 marker and palette reference. Digital swatches are approximate. Palettes are automatically generated and may not suit their category; assess colors yourself and recommend paper tests. No access to personal favorites." }
  );
  const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

  server.registerTool("list_palettes", {
    description: "Use to browse actual DecoTime palettes and choose colors for any requested subject. Search supports color names and a few topics only; for other subjects omit query and inspect pages. Results are suggestions, not curated subject matches.",
    inputSchema: z.object({ query: querySchema, ...pagination }),
    annotations
  }, async ({ query, offset, limit }) => {
    const items = palettes.map(palette => ({ palette, score: paletteScore(palette, query) }))
      .filter(item => item.score > 0).sort((a, b) => b.score - a.score).map(item => item.palette);
    return result(page(items, offset, limit));
  });

  server.registerTool("get_palette", {
    description: "Look up a palette by the stable ID returned by list_palettes.",
    inputSchema: z.object({ id: z.string().min(1).max(80).describe("Palette identifier, for example pastel-1") }),
    annotations
  }, async ({ id }) => {
    const palette = palettes.find(item => item.id === id);
    return palette ? result({ palette }) : { isError: true, content: [{ type: "text", text: "Palette not found." }] };
  });

  server.registerTool("list_markers", {
    description: "Find or browse DecoTime 300 markers by number, English name, Dutch or English color, and light/dark. Returns their approximate digital swatches.",
    inputSchema: z.object({ query: querySchema, ...pagination }),
    annotations
  }, async ({ query, offset, limit }) => result(page(markers.filter(marker => matches(marker, query)), offset, limit)));

  server.registerTool("get_marker", {
    description: "Look up one DecoTime marker using its exact number or code, such as 01 or WG9.",
    inputSchema: z.object({ code: z.string().trim().min(1).max(16).describe("Exact marker code") }),
    annotations
  }, async ({ code }) => {
    const marker = markers.find(item => item.code.toLowerCase() === code.toLowerCase());
    return marker ? result({ marker }) : { isError: true, content: [{ type: "text", text: "Marker not found." }] };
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
