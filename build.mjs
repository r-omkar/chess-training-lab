import fs from "node:fs";
import { build } from "esbuild";
const file = (f) => fs.readFileSync(f, "utf8"),
  b64 = (f) => fs.readFileSync(f).toString("base64");
const engine = "node_modules/stockfish/src/stockfish-17.1-lite-single-03e3232";
const code = (
  await build({
    entryPoints: ["src/app.js"],
    write: false,
    bundle: true,
    minify: true,
    target: "es2022",
  })
).outputFiles[0].text;
const font = b64(
  "node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
);
const credits = [
  "stockfish/Copying.txt",
  "lucide/LICENSE",
  "chess.js/LICENSE",
  "@fontsource-variable/dm-sans/LICENSE",
]
  .map((p) => p + "\n" + file("node_modules/" + p))
  .join("\n");
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync(
  "dist/index.html",
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101212"><link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-192.png"><link rel="icon" href="./icon-192.png"><title>Chess Lab · Rapid training</title><style>@font-face{font-family:DM;src:url(data:font/woff2;base64,${font});font-weight:100 1000;font-display:swap}${file("src/style.css")}</style></head><body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${file("src/pieces.svg").slice(file("src/pieces.svg").indexOf("<!--"))}</svg>
<div id="app"></div><dialog id="modal"></dialog><div id="toast" role="status"></div>
<script type="text/plain" id="licenses">${credits}</script><script type="text/plain" id="stock">${b64(engine + ".js")}</script><script type="text/plain" id="wasm">${b64(engine + ".wasm")}</script><script>${code.replaceAll("</script", "<\\/script")}</script></body></html>`,
);
import { createHash } from "node:crypto";
const revision = createHash("sha256")
  .update(file("dist/index.html"))
  .update(file("src/sw.js"));
for (const f of ["manifest.webmanifest", "icon-192.png", "icon-512.png"]) {
  fs.copyFileSync("public/" + f, "dist/" + f);
  revision.update(fs.readFileSync("public/" + f));
}
fs.writeFileSync(
  "dist/sw.js",
  file("src/sw.js").replace(
    "__REVISION__",
    revision.digest("hex").slice(0, 20),
  ),
);
