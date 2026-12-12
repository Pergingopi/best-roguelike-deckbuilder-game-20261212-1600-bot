// Tiny static server for play-testing: `node serve.ts` serves game/
// at http://localhost:8080 with no dependencies beyond Node itself.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const gameRoot = join(dirname(fileURLToPath(import.meta.url)), "game");
const port = Number(process.env.PORT || 8080);

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", "http://localhost");
    const wanted = url.pathname === "/" ? "/index.html" : url.pathname;
    const safePath = normalize(wanted).replace(/^(\.\.[/\\])+/, "");
    const filePath = join(gameRoot, safePath);
    if (!filePath.startsWith(gameRoot)) throw new Error("outside game root");
    const body = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": MIME_TYPES[extname(filePath)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    response.end(body);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain" });
    response.end("Not found in the Ember Archive.");
  }
});

server.listen(port, () => {
  console.log("Ember Archive at http://localhost:" + port + " (Ctrl+C to stop)");
});
