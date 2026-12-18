import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const files = [
  "index.html",
  "icon-192.png",
  "icon-512.png",
  "sw.js",
  "manifest.webmanifest",
];
assert.deepEqual(fs.readdirSync("dist").sort(), files.sort());
const html = fs.readFileSync("dist/index.html", "utf8");
assert(html.includes("Chess Lab"));
for (const id of ["stock", "wasm"]) {
  const bytes = Buffer.from(
    html.match(new RegExp('id="' + id + '">([^<]+)</script>'))[1],
    "base64",
  );
  if (id === "wasm") assert(WebAssembly.validate(bytes));
  else new vm.Script(bytes.toString());
}
new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
const manifest = JSON.parse(
  fs.readFileSync("dist/manifest.webmanifest", "utf8"),
);
assert.equal(manifest.scope, "./");
for (const icon of manifest.icons) {
  const png = fs.readFileSync("dist/" + icon.src);
  assert.equal(icon.sizes, png.readUInt32BE(16) + "x" + png.readUInt32BE(20));
}
const worker = fs.readFileSync("dist/sw.js", "utf8");
assert(!worker.includes("__REVISION__"));
new vm.Script(worker);
console.log(
  "Site files, icons, inline scripts, service worker and Stockfish WebAssembly verified.",
);
