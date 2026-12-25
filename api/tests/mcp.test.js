const test = require("node:test");
const assert = require("node:assert/strict");
const { Client, StreamableHTTPClientTransport } = require("@modelcontextprotocol/client");
const { handle } = require("../src/server.js");
const markers = require("../generated/markers.json");
const { makePalettes } = require("../generated/palette-data.js");

const endpoint = process.env.MCP_TEST_URL || "http://127.0.0.1:7077/api/mcp";
const fetchOption = process.env.MCP_TEST_URL ? {} : {
  fetch: (url, init) => handle(new Request(url, init))
};

async function connectedClient() {
  const client = new Client({ name: "decotime-test", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(new URL(endpoint), {
    protocolVersion: "2025-06-18", ...fetchOption
  });
  await client.connect(transport);
  return client;
}

test("MCP client can discover and use read-only tools", async () => {
  const client = await connectedClient();
  try {
    const tools = (await client.listTools()).tools;
    assert.deepEqual(tools.map(tool => tool.name).sort(), ["get_marker", "get_palette", "list_markers", "list_palettes"]);
    assert.ok(tools.every(tool => tool.annotations.readOnlyHint));
    const marker = await client.callTool({ name: "get_marker", arguments: { code: "01" } });
    assert.deepEqual(JSON.parse(marker.content[0].text).marker, markers.find(item => item.code === "01"));
    const palette = await client.callTool({ name: "get_palette", arguments: { id: "pastel-1" } });
    assert.deepEqual(JSON.parse(palette.content[0].text).palette, makePalettes(markers)[0]);
    const missing = await client.callTool({ name: "get_marker", arguments: { code: "nonexistent" } });
    assert.equal(missing.isError, true);
  } finally {
    await client.close();
  }
});

test("pagination and color search return bounded, real results", async () => {
  const client = await connectedClient();
  try {
    const response = await client.callTool({ name: "list_palettes", arguments: { query: "dennenboom", limit: 3 } });
    const page = JSON.parse(response.content[0].text);
    assert.equal(page.items.length, 3);
    assert.equal(page.nextOffset, 3);
    assert.ok(page.items.every(item => makePalettes(markers).some(actual => actual.id === item.id)));
    const invalid = await client.callTool({ name: "list_palettes", arguments: { limit: 100 } });
    assert.equal(invalid.isError, true);
    const empty = await client.callTool({ name: "list_markers", arguments: { query: "not-a-marker" } });
    assert.equal(JSON.parse(empty.content[0].text).total, 0);
  } finally {
    await client.close();
  }
});

test("brand parameter selects the Nukido set and defaults to DecoTime", async () => {
  const client = await connectedClient();
  try {
    const nukido = require("../generated/markers-nukido.json");
    const all = await client.callTool({ name: "list_markers", arguments: { brand: "nukido", limit: 1 } });
    const data = JSON.parse(all.content[0].text);
    assert.equal(data.brand, "nukido");
    assert.equal(data.total, 168);
    const marker = await client.callTool({ name: "get_marker", arguments: { brand: "nukido", code: "CG0.5" } });
    assert.deepEqual(JSON.parse(marker.content[0].text).marker, nukido.find(item => item.code === "CG0.5"));
    const palette = await client.callTool({ name: "get_palette", arguments: { brand: "nukido", id: "pastel-1" } });
    assert.deepEqual(JSON.parse(palette.content[0].text).palette, makePalettes(nukido)[0]);
    const fallback = await client.callTool({ name: "list_markers", arguments: { limit: 1 } });
    assert.equal(JSON.parse(fallback.content[0].text).brand, "decotime");
    const invalid = await client.callTool({ name: "list_markers", arguments: { brand: "other" } });
    assert.equal(invalid.isError, true);
  } finally {
    await client.close();
  }
});

test("unknown browser origins are rejected", async () => {
  const request = new Request(endpoint, { headers: { origin: "https://untrusted.example" } });
  const response = process.env.MCP_TEST_URL ? await fetch(request) : await handle(request);
  assert.equal(response.status, 403);
});
