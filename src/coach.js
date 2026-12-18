import { Chess } from "chess.js";
import data from "./bank.json" with { type: "json" };
export const topics = [
  "Loose pieces",
  "Knight forks",
  "Mating nets",
  "Rook finishes",
  "King safety",
  "Pinned defenders",
  "Board vision",
  "Game corrections",
];
export const instructions = [
  "Capture the queen without allowing an immediate recapture.",
  "Check the king with a knight, then win the queen.",
  "Find checkmate in one. Cover every escape square.",
  "Find the move that gives checkmate immediately.",
  "You are in check. Find the only legal response.",
  "Take the enemy rook with a bishop. Its defender cannot legally recapture.",
  "Follow the objective in this position.",
  "Find the engine’s preferred move from your game.",
];
export const notes = [
  "Look at every enemy piece you can capture. Then count the legal defenders. A queen with no safe recapture deserves your attention.",
  "Work backwards. Which squares could a knight use to check the king? Check whether one of those squares also attacks the queen.",
  "Start with the enemy king’s escape squares. Use your queen to check while your king or another piece guards the exit.",
  "The rook needs help. Find a rank or file where the enemy king is trapped, then see which escape squares are covered.",
  "When in check, look for three options. Capture the attacker, block the line, or move the king. A knight check cannot be blocked.",
  "A piece may appear to defend a rook but be unable to move. Trace the line between that defender and its own king.",
  "Before thinking about your move, ask what changed. Which of your pieces can your opponent take now? Then check your intended destination.",
  "Look for a threat you missed in a completed game. Compare your first idea with the engine line, then explain the difference in one sentence.",
];
export const drills = {};
data.forEach(
  ([t, fen, line], i) =>
    (drills[i] = {
      id: String(i),
      t,
      fen,
      line: line.split(" "),
      q: instructions[t],
      why: notes[t],
    }),
);
const custom = [
  [
    "e4 e5 Nf3 Nc6 Bb5 a6",
    "Ba4",
    "Black just played …a6. Retreat your attacked bishop one square to the edge of the board, keeping pressure on c6.",
    "The pawn on a6 attacks b5. From a4 the bishop still eyes c6. Exchanging on c6 is also playable, but here we’re practising a retreat.",
  ],
  [
    "e4 e5 Bc4 Nc6 Qh5",
    "g6",
    "Block the queen’s path to f7 with a pawn while attacking her.",
    "The bishop on c4 protects f7. Chasing the queen with …Nf6 would allow Qxf7 mate. The pawn on g6 cuts the diagonal.",
  ],
  [
    "3r2k1/pp3ppp/8/8/3n4/8/PP3PPP/2Q3K1 b - - 0 24",
    "Ne2+ Kf1 Nxc1",
    "Find a knight check that also attacks the queen. Finish the tactic.",
    "From e2 the knight attacks g1 and c1. White must answer check first. The other check on f3 allows the g-pawn to capture.",
  ],
  [
    "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 c3 O-O Bg5 h6 Bh4 a6",
    "Nbd2",
    "Develop your last knight from its starting square and add a defender to e4.",
    "The knight on b1 has no job yet. From d2 it defends e4 and can later travel via f1 to g3.",
  ],
  [
    "k7/2Q5/2K5/8/8/8/8/8 w - - 0 52",
    "Qb7#",
    "Deliver checkmate in one without stalemating the king.",
    "Your king protects b7. The queen gives check and covers a7 and b8. Moving the queen to b6 instead would be stalemate.",
  ],
  [
    "e4 e5 Nf3 Nc6 Bc4 Bc5",
    "O-O",
    "Castle kingside. Move the king two squares towards its rook.",
    "Castling connects your king to its pawn shelter and activates the rook on f1. Check the route is clear of attacks.",
  ],
  [
    "e4 e5 Nf3",
    "Nc6",
    "Develop a knight to defend the attacked e5 pawn.",
    "The knight on c6 defends e5 while helping control d4. Use development to solve an immediate problem.",
  ],
  [
    "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7",
    "e3",
    "Use one pawn move to support d4 and open the f1 bishop.",
    "The pawn now reinforces d4, while the bishop can develop along the f1–a6 diagonal.",
  ],
  [
    "e4 c5 Nf3 d6 d4 cxd4",
    "Nxd4",
    "Recapture in the centre without exposing your queen.",
    "Recapturing with the knight gives it an active central square and keeps the queen safe from a tempo-gaining …Nc6.",
  ],
  [
    "e4 e5 Nf3 Nc6 Bc4 d6",
    "d4",
    "Challenge e5 by advancing the d-pawn two squares.",
    "If Black swaps pawns, your knight can recapture on d4. The c1 bishop now has an open diagonal.",
  ],
  [
    "f3 e5 g4",
    "Qh4#",
    "White has opened a diagonal to the king. Deliver mate.",
    "The missing pawns on f2 and g3 leave the e1–h4 diagonal open. No piece can block the queen.",
  ],
  [
    "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
    "Re8#",
    "Use the rook to deliver a back-rank mate.",
    "Black’s own pawns take away the king’s flight squares. The rook controls the entire eighth rank.",
  ],
];
custom.forEach(([start, line, q, why], i) => {
  let c = new Chess();
  if (start.includes("/")) c.load(start);
  else start.split(" ").forEach((m) => c.move(m));
  const id = "c" + i;
  drills[id] = {
    id,
    t: [6, 4, 1, 6, 2, 6, 6, 6, 6, 6, 2, 3][i],
    fen: c.fen(),
    line: line.split(" "),
    q,
    why,
    last: c.history({ verbose: true }).at(-1)?.to,
  };
});
export const dateKey = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export const dayNum = () => Math.floor(Date.parse(dateKey()) / 86400000);
export const get = (s, id) => drills[id] || s.personal[id];
export function stats(s, t) {
  const results = s.log.filter((a) => t == null || a.t === t);
  return {
    n: results.length,
    rate: results.length
      ? Math.round((100 * results.filter((a) => a.ok).length) / results.length)
      : null,
  };
}
export function due(s) {
  return Object.keys(s.cards)
    .filter((id) => get(s, id) && s.cards[id].due <= dayNum())
    .sort((a, b) => s.cards[a].due - s.cards[b].due);
}
export function record(s, id, ok) {
  const prior = s.cards[id]?.step || 0,
    step = ok ? Math.min(prior + 1, 6) : 0;
  s.log.push({ id, t: get(s, id).t, ok, date: dateKey() });
  s.cards[id] = { step, due: dayNum() + [1, 3, 7, 14, 30, 60, 90][step] };
}
export function pick(s, t, n = 5) {
  const ids = Object.keys({ ...drills, ...s.personal }).filter(
    (id) => t == null || get(s, id).t === t,
  );
  const rank = (id) =>
    s.cards[id]
      ? (s.cards[id].due - dayNum() <= 0 ? -5000 : 5000) +
        s.cards[id].due -
        dayNum()
      : id.startsWith("g")
        ? -1000
        : id.startsWith("c")
          ? -200 + Number(id.slice(1))
          : Number(id) % 100;
  return ids.sort((a, b) => rank(a) - rank(b)).slice(0, n);
}
export const calendar = [
  "Spot the threat",
  "Play a rapid game",
  "Find the fork",
  "Guard your king",
  "Play a rapid game",
  "Finish the game",
  "Weekly check-in",
];
export function makeDay(s, n) {
  const weekday = (n - 1) % 7,
    play = [1, 4].includes(weekday);
  const byWeakness = Array.from({ length: 7 }, (_, t) => ({
    t,
    ...stats(s, t),
  }))
    .filter((a) => a.n && a.rate < 80)
    .sort((a, b) => a.rate - b.rate)[0]?.t;
  const base = [6, 6, 1, 4, 0, 2, 3][weekday];
  const coach =
    s.assignment &&
    n <= s.assignment.until &&
    n > s.assignment.after &&
    !play &&
    [0, 2, 5].includes(weekday);
  const t = coach
    ? s.assignment.t
    : n <= 7
      ? base
      : byWeakness != null && weekday % 2 === 0
        ? byWeakness
        : (base + Math.floor(n / 7)) % 7;
  let ids = [
    ...due(s).slice(0, 2),
    ...Object.keys(s.personal)
      .filter((k) => !s.cards[k])
      .slice(0, 1),
    ...pick(s, t, 6),
    ...pick(s, (t + 2) % 6, 6),
  ];
  if (n == 1) ids = ["c0", "c1", "c2", "c3", "c4"];
  if (weekday === 6)
    ids = [
      ...due(s).slice(0, 2),
      ...Array.from(
        { length: 6 },
        (_, i) => pick(s, (i + Math.floor(n / 7)) % 6, 1)[0],
      ),
    ];
  return {
    n,
    play,
    t,
    coach: coach ? s.assignment.note : null,
    title: coach
      ? topics[t]
      : play || n <= 7 || weekday === 6
        ? calendar[weekday]
        : topics[t],
    ids: [...new Set(ids)].slice(0, 5),
    step: 0,
    idx: 0,
    answers: [],
    start: dateKey(),
  };
}
export function gameFrom(pgn, side = "auto", username = "") {
  const b = new Chess();
  b.loadPgn(pgn.trim(), { strict: false });
  const h = b.getHeaders(),
    moves = b.history({ verbose: true });
  if (!moves.length || moves.length > 900)
    throw Error("Please provide a completed standard chess game.");
  const white = h.White || "White",
    black = h.Black || "Black";
  const color =
    side === "auto"
      ? username.trim() && black.toLowerCase() === username.trim().toLowerCase()
        ? "b"
        : "w"
      : side;
  return {
    white,
    black,
    color,
    first: moves[0].before,
    moves: moves.map((m) => m.san),
    result: h.Result || "*",
    date: h.Date && !h.Date.includes("?") ? h.Date : "Undated",
    pgn: pgn.trim(),
    rating: Number(color === "w" ? h.WhiteElo : h.BlackElo) || null,
  };
}
export function positions(g) {
  const b = new Chess(g.first);
  return [
    g.first,
    ...g.moves.map((m) => {
      b.move(m);
      return b.fen();
    }),
  ];
}
export function parseAssignment(text) {
  const [topic, ...rest] = text.trim().split("|");
  const t = topics
    .slice(0, 7)
    .findIndex((v) => v.toLowerCase() === topic.toLowerCase().trim());
  const note = rest.join("|").trim();
  if (t === -1 || !note || note.length > 400)
    throw Error(
      "Use an available topic, a vertical bar and a note of up to 400 characters.",
    );
  return { t, note };
}
