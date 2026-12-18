import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const types = new Map([
  ["index.html", "text/html; charset=utf-8"],
  ["sw.js", "text/javascript"],
  ["manifest.webmanifest", "application/manifest+json"],
  ["icon-192.png", "image/png"],
  ["icon-512.png", "image/png"],
]);
createServer((req, res) => {
  const path = req.url.split("?")[0].slice(1) || "index.html";
  if (!types.has(path) || !["GET", "HEAD"].includes(req.method)) {
    res.writeHead(404);
    return res.end();
  }
  try {
    const asset = readFileSync(new URL("./dist/" + path, import.meta.url));
    res.writeHead(200, {
      "Content-Type": types.get(path),
      "Cache-Control": "no-cache",
    });
    res.end(asset);
  } catch {
    res.writeHead(404);
    res.end("Run npm run build before starting the app.");
  }
}).listen(15000, "127.0.0.1", () =>
  console.log("Open http://127.0.0.1:15000 and use Ctrl+C to stop."),
);
