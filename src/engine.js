import { Chess } from "chess.js";
import { positions } from "./coach.js";
function engine() {
  const file = (id, type) =>
    URL.createObjectURL(
      new Blob(
        [
          Uint8Array.from(atob(document.getElementById(id).textContent), (x) =>
            x.charCodeAt(0),
          ),
        ],
        { type },
      ),
    );
  const js = file("stock", "text/javascript"),
    wasm = file("wasm", "application/wasm");
  const w = new Worker(js + "#" + encodeURIComponent(wasm));
  let error;
  return {
    close() {
      w.terminate();
      URL.revokeObjectURL(js);
      URL.revokeObjectURL(wasm);
    },
    query(fen) {
      return new Promise((resolve, reject) => {
        const fail = () => {
          error = Error(
            "Engine unavailable. Try opening this file in the latest Chrome or Safari.",
          );
          reject(error);
        };
        if (error) return reject(error);
        const timer = setTimeout(fail, 20000);
        w.onerror = () => {
          clearTimeout(timer);
          fail();
        };
        let cp = 0,
          line = [];
        w.onmessage = ({ data }) => {
          const m = data.match(/score (cp|mate) (-?\d+).* pv (.+)/);
          if (m) {
            cp = m[1] === "mate" ? (+m[2] > 0 ? 10000 : -10000) : +m[2];
            line = m[3].trim().split(" ");
          }
          if (data.startsWith("bestmove")) {
            clearTimeout(timer);
            resolve({ cp, line });
          }
        };
        w.postMessage("position fen " + fen);
        w.postMessage("go depth 10");
      });
    },
  };
}
export async function analyze(g, progress) {
  const fens = positions(g),
    list = [],
    e = engine();
  try {
    for (let i = 0; i < g.moves.length; i++) {
      if (fens[i].split(" ")[1] !== g.color) continue;
      progress(i, g.moves.length);
      const b = new Chess(fens[i]),
        before = await e.query(fens[i]);
      const best = before.line.slice(0, 4).map((m) => b.move(m).san);
      if (!best.length || best[0] === g.moves[i]) continue;
      const next = new Chess(fens[i + 1]);
      const after = next.isGameOver()
        ? { cp: next.isCheckmate() ? -10000 : 0, line: [] }
        : await e.query(fens[i + 1]);
      const loss = Math.max(
        0,
        Math.min(1500, before.cp) + Math.min(1500, after.cp),
      );
      if (loss < 80) continue;
      const reply = after.line.length ? next.move(after.line[0]).san : "";
      list.push({ i, loss, best, reply, fen: fens[i], played: g.moves[i] });
    }
    return list.sort((a, b) => b.loss - a.loss).slice(0, 5);
  } finally {
    e.close();
  }
}
