const { app } = require("@azure/functions");
const { handle } = require("../server.js");

app.http("mcp", {
  methods: ["GET", "POST", "DELETE"],
  authLevel: "anonymous",
  route: "mcp",
  handler: async request => {
    const body = request.method === "POST" ? await request.text() : undefined;
    if (body && Buffer.byteLength(body, "utf8") > 16384) {
      return { status: 413, body: "Request too large." };
    }
    const webRequest = new Request(request.url, { method: request.method, headers: request.headers, body });
    const response = await handle(webRequest);
    return { status: response.status, headers: response.headers, body: response.body };
  }
});
