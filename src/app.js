import {
  budgets,
  defaults,
  validateProfile,
  fresh,
  profileStore,
  splitBudget,
} from "./profiles.js";
import { lessons, challenges } from "./lessons.js";
import { Chess } from "chess.js";
import {
  parseAssignment,
  topics,
  notes,
  drills,
  makeDay,
  record,
  pick,
  due,
  gameFrom,
  positions,
  get,
  dateKey,
  stats,
} from "./coach.js";
import { scene, knight } from "./art.js";
import { analyze } from "./engine.js";
import {
  Sun,
  BookOpen,
  Swords,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Clock3,
  Layers,
  Play,
  Target,
  Puzzle,
  RotateCcw,
  Check,
  Lightbulb,
  CalendarDays,
  Flame,
  MessageSquareText,
  Brain,
  Settings2,
  Download,
  Upload,
  RefreshCw,
  X,
  Copy,
  ClipboardCheck,
  Flag,
  Repeat2,
  Trophy,
  ExternalLink,
  Pause,
  Save,
  SlidersHorizontal,
  GraduationCap,
  Eye,
  ScanEye,
  CircleCheck,
  TriangleAlert,
} from "lucide";
const icons = {
  Sun,
  BookOpen,
  Swords,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Clock3,
  Layers,
  Play,
  Target,
  Puzzle,
  RotateCcw,
  Check,
  Lightbulb,
  CalendarDays,
  Flame,
  MessageSquareText,
  Brain,
  Settings2,
  Download,
  Upload,
  RefreshCw,
  X,
  Copy,
  ClipboardCheck,
  Flag,
  Repeat2,
  Trophy,
  ExternalLink,
  Pause,
  Save,
  SlidersHorizontal,
  GraduationCap,
  Eye,
  ScanEye,
  CircleCheck,
  TriangleAlert,
};
const icon = (k, size = 19) =>
  k
    ? `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="${k === "Play" ? "currentColor" : "none"}">${icons[
        k
      ]
        .map(
          ([tag, a]) =>
            "<" +
            tag +
            " " +
            Object.entries(a)
              .map(([key, v]) => key + '="' + v + '"')
              .join(" ") +
            "/>",
        )
        .join("")}</svg>`
    : "";
const $ = (s) => document.querySelector(s),
  esc = (v) =>
    String(v ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
const btn = (act, label, ic = "", cls = "secondary", extra = "") =>
  `<button class="${cls}" data-act="${act}" ${extra}>${icon(ic, 18)}${label}</button>`;
const nav = ["Today", "Practice", "Game review", "Progress"],
  tabs = ["Sun", "Puzzle", "Swords", "ChartNoAxesCombined"],
  colors = ["green", "lilac", "amber", "cyan"],
  names = { w: "White", b: "Black" },
  pieces = {
    k: "king",
    q: "queen",
    r: "rook",
    b: "bishop",
    n: "knight",
    p: "pawn",
  };
let activeId = "guest",
  store,
  s = fresh(),
  storageOk = true;
try {
  store = profileStore(localStorage);
  const previous = store.current();
  if (previous) {
    s = store.load(previous);
    activeId = previous;
  } else {
    store.save(activeId, s);
    store.activate(activeId);
  }
} catch {
  storageOk = false;
}
const budget = () => splitBudget(s.profile.minutes);
const goalDate = () =>
  new Date(s.profile.deadline + "T12:00:00").toLocaleDateString(undefined, {
    dateStyle: "medium",
  });
let tab = 0,
  view = "home",
  task = null,
  game = 0,
  ply = 0,
  flip = false,
  history = [],
  run = null,
  selected = "",
  hint = "",
  result = "",
  busy = false,
  toastTimer;
function toast(t) {
  ($("#modal").open ? $("#modal") : document.body).append($("#toast"));
  $("#toast").textContent = t;
  $("#toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 3500);
}
function save() {
  try {
    store.save(activeId, s);
    storageOk = true;
  } catch {
    storageOk = false;
    toast("Storage unavailable. Export a backup before closing.");
  }
}
const popup = (html) => {
  document.body.append($("#toast"));
  $("#modal").innerHTML =
    `<button data-act="close" class="close" aria-label="Close">${icon("X")}</button>` +
    html;
  if (!$("#modal").open) $("#modal").showModal();
};
const rate = () => s.ratings.at(-1)?.value || s.profile.start;
const subtitle = () => s.ratings.at(-1)?.source || "Starting rating";
const streak = () => {
  let ds = new Set([...s.log, ...s.done].map((a) => a.date)),
    d = new Date(),
    n = 0;
  if (!ds.has(dateKey(d))) d.setDate(d.getDate() - 1);
  while (ds.has(dateKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
};
const fmt = (d = new Date()) =>
  d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
const day = () => s.day,
  step = () => day().step;
function go(t = tab, v = "home") {
  tab = t;
  view = v;
  flip = false;
  selected = "";
  $("#modal").close();
  draw();
  window.scrollTo(0, 0);
}
function draw() {
  $("#app").innerHTML =
    `<header><div class="wrap top"><button data-act="tab:0" class="brand"><svg viewBox="0 0 32 32" width="34" height="34" fill="var(--lime)">${knight}</svg><span>Chess <b>Lab</b></span></button>
 <nav>${nav.map((a, i) => btn("tab:" + i, a, tabs[i], tab === i ? "active" : "")).join("")}</nav>
 <button data-act="profile" class="user"><span class="avatar">${esc(s.profile.name[0].toUpperCase())}</span><span class="playerName">${esc(s.profile.name)}</span> ${icon("ChevronDown", 16)}</button></div></header>
 <main class="wrap">${storageOk ? "" : '<p class="warn">Browser storage is unavailable. Export a backup before closing.</p>'}${view === "solve" ? solvePage() : view === "game" ? replay() : view === "lesson" ? lesson() : view === "reflect" ? reflect() : [home, practice, games, progress][tab]()}</main>`;
}
function gauge() {
  let value = rate(),
    p = Math.min(1, value / s.profile.goal);
  return `<div class="card gauge"><div class="between"><h3>Rapid rating</h3>${btn("rating", "", "SlidersHorizontal", "bare", 'aria-label="Update rating"')}</div>
 <div class="meter"><svg viewBox="0 0 260 144" width="100%"><path id="arc" d="M16 128A114 114 0 0 1 244 128" pathLength="100" fill="none" stroke="#353a3b" stroke-width="12" stroke-linecap="round"/><path d="M16 128A114 114 0 0 1 244 128" pathLength="100" fill="none" stroke="var(--lime)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${p * 100} 101"/>
 ${Array.from({ length: 41 }, (_, i) => `<path d="M30 128h${i % 5 ? 4 : 8}" transform="rotate(${i * 4.5} 130 128)" stroke="#555d59" stroke-width="1.5"/>`).join("")}
 <circle cx="16" cy="128" r="7" transform="rotate(${p * 180} 130 128)" fill="#14220d" stroke="var(--lime)" stroke-width="4"/></svg><div><strong>${value}</strong><small>${esc(subtitle())}</small></div></div>
 <div class="between goal"><span>${icon("Target", 18)} Goal <b>${s.profile.goal}</b></span><span>${value >= s.profile.goal ? "Goal reached" : s.profile.goal - value + " to go"}</span></div></div>`;
}
function rows() {
  return day().play
    ? [
        [
          "Swords",
          `Play one ${budget().game}+0 game`,
          `${s.profile.minutes} min`,
          "Play on Chess.com",
        ],
      ]
    : [
        ["BookOpen", "Learn the concept", `${budget().learn} min`, "Lesson"],
        [
          "Puzzle",
          "Solve five positions",
          `${budget().train} min`,
          "Interactive practice",
        ],
        [
          "RotateCcw",
          "Review your decisions",
          `${budget().review} min`,
          "Reflection",
        ],
      ];
}
function home() {
  const d = day(),
    r = rows(),
    done = step() === r.length;
  return `<div class="heading"><div><div class="muted date">${icon("CalendarDays", 17)}${fmt()}</div><h1>Today’s training</h1></div><button class="pill" data-act="tab:3">${icon("Flame", 19)} ${streak()} day streak</button></div>
 ${s.profile.name === "Guest" && !s.configured ? `<section class="welcome between"><div><b>Make this plan yours</b><small>Set your rating, goal date and practice time, or train as a guest.</small></div>${btn("editPlayer", "Set up profile", "SlidersHorizontal", "outline")}</section>` : ""}
 <div class="grid"><section class="hero">${scene()}<div class="heroText"><div class="eyebrow"><span>DAY ${String(d.n).padStart(2, "0")}</span> <i></i> ${d.play ? "RAPID" : d.n % 7 ? "TRAINING" : "WEEKLY REVIEW"}</div>
 <h2>${esc(d.title)}</h2><div class="meta">${icon("Clock3", 18)} ${s.profile.minutes} min <i></i> ${icon(d.play ? "Swords" : "Layers", 18)} ${d.play ? "1 game" : "5 positions"}</div>
 ${btn(done ? "advance" : "begin", done ? "Next training day" : step() || d.idx ? "Resume session" : "Start session", done ? "CalendarDays" : "Play", "primary")}</div></section>
 ${gauge()}
 <section class="card plan"><div class="between"><h3>Session plan</h3><small>${Math.min(step(), r.length)} of ${r.length} complete</small></div>
 ${r.map(([ic, title, time, sub], i) => `<button class="row" data-act="stage:${i}"><span class="tile ${colors[i]}">${icon(i < step() ? "Check" : ic, 22)}</span><span class="fill"><b>${title}</b><small>${i < step() ? "Completed" : i === 1 ? d.idx + " of 5 solved" : sub}</small></span><small>${time}</small>${icon("ChevronRight", 18)}</button>`).join("")}
 ${d.play ? "<p>Use any time left to review the game. Save the PGN for your next session.</p>" : ""}</section>
 <section class="card tip"><div class="inline"><span class="tile green">${icon("Lightbulb", 22)}</span><h3>Coach’s note</h3></div><p>${d.play ? "Check your clock at moves 10 and 20. Keep a third of your time for the endgame. Before each move, look for your opponent’s strongest check." : esc(d.coach || notes[d.t])}</p>
 ${btn("coach", "Open coach notebook", "MessageSquareText", "outline full")}</section></div>`;
}
function title(h, p) {
  return `<div class="heading"><div><h1>${h}</h1><p>${p}</p></div></div>`;
}
function practice() {
  const rev = due(s),
    g = Object.keys(s.personal);
  return (
    title("Practice", "Choose a skill or revisit a position you missed.") +
    `<section class="card between adaptive"><div><h3>Adaptive practice</h3><p>${rev.length} due for review · ${g.length} saved from your games</p></div>${btn("practice:mix", "Start mixed set", "Play", "primary")}</section>
 <div class="topics">${topics
   .map((t, i) => {
     let a = stats(s, i),
       count =
         i === 7
           ? g.length
           : Object.values(drills).filter((p) => p.t === i).length;
     return `<button class="card topic" data-act="${count ? "practice:" + i : "tab:2"}"><div class="between"><span class="tile ${colors[i % 4]}">${icon(["ScanEye", "Puzzle", "Target", "Trophy", "Flag", "Layers", "Eye", "Swords"][i], 24)}</span>${icon("ChevronRight")}</div><h3>${t}</h3><p>${count ? count + " positions" : "Review a game to add drills"}${a.n ? " · " + a.rate + "% unaided" : ""}</p></button>`;
   })
   .join("")}</div>`
  );
}
function progress() {
  const a = stats(s),
    r = s.ratings.slice(-7);
  return (
    title(
      "Progress",
      `${esc(s.profile.name)} · Rapid · Goal ${s.profile.goal} by ${goalDate()}`,
    ) +
    `<div class="grid"><section class="card"><h3>Training history</h3><div class="numbers">${[
      [s.done.length, "Sessions"],
      [a.n, "Attempts"],
      [a.n ? a.rate + "%" : "—", "Unaided"],
      [streak(), "Day streak"],
    ]
      .map(([n, l]) => `<div><strong>${n}</strong><small>${l}</small></div>`)
      .join("")}</div>
 <div class="between"><b>Recent rating updates</b>${btn("rating", "Log rating", "", "link")}</div>
 ${
   r.length
     ? r
         .reverse()
         .map(
           (e) =>
             `<div class="line between"><small>${esc(e.date)} · ${esc(e.source)}</small><b>${e.value}</b></div>`,
         )
         .join("")
     : "<p>Sync Chess.com or log a new rating to start your history.</p>"
 }</section>${gauge()}
 <section class="card"><h3>First-try accuracy</h3><p>Hints, retries and revealed moves count as assisted.</p>
 ${topics
   .map((t, i) => {
     let a = stats(s, i);
     return `<div class="line between"><b>${t}</b><small>${a.n ? a.n + " tries · " + a.rate + "%" : "No attempts"}</small></div>`;
   })
   .join("")}</section>
 <section class="card"><h3>Training log</h3>${
   s.done.length
     ? s.done
         .slice(-8)
         .reverse()
         .map(
           (x) =>
             `<div class="line"><b>${esc(x.title)}</b><small>${esc(x.date)} · ${esc(x.note)}</small></div>`,
         )
         .join("")
     : "<p>Each completed session and your reflection will appear here.</p>"
 }${btn("coach", "Coaching summary", "ClipboardCheck", "outline full")}</section></div>`
  );
}
function back() {
  return btn("tab:" + tab, nav[tab], "ChevronLeft", "back");
}
function lesson() {
  const d = day();
  return (
    back() +
    `<section class="card reading"><div class="eyebrow">DAY ${d.n} · ${budget().learn} MIN LESSON</div><h2>${esc(d.title)}</h2><p class="lead">${notes[d.t]}</p>${d.coach ? '<p class="feedback good">' + esc(d.coach) + "</p>" : ""}
 ${lessons[d.t].map(([a, b]) => `<div class="line"><b>${a}</b><p>${b}</p></div>`).join("")}
 ${btn("lessonDone", "Practise on the board", "Play", "primary")}</section>`
  );
}
function reflect() {
  const d = day();
  return (
    back() +
    `<section class="card reading"><div class="eyebrow">DAY ${d.n} · REVIEW</div><h2>What did you notice?</h2><p>${challenges[d.t]} Then replay the positions you needed help with.</p>
 ${d.ids.map((id, i) => `<button data-act="again:${id}" class="row"><span class="tile ${d.answers[i] ? "green" : "amber"}">${icon(d.answers[i] ? "Check" : "RotateCcw")}</span><span class="fill"><b>${topics[get(s, id).t]}</b><small>${d.answers[i] ? "Unaided" : "Assisted"} · Replay</small></span>${icon("ChevronRight")}</button>`).join("")}
 <label>One habit for your next game<textarea id="note" placeholder="I’ll pause when a pawn attacks my piece.">${esc(d.draft || "")}</textarea></label>
 ${btn("finish", step() === 3 ? "Back to today" : "Finish session", "Check", "primary")}</section>`
  );
}
function board(fen, side, last = "", interactive = false) {
  const b = new Chess(fen),
    moves = selected
      ? b.moves({ square: selected, verbose: true }).map((m) => m.to)
      : [];
  let cells = b
    .board()
    .flat()
    .map((p, i) => {
      const x = i % 8,
        y = i >> 3,
        f = "abcdefgh"[x],
        r = 8 - y,
        sq = f + r;
      return `<button aria-label="${sq} ${p ? names[p.color] + " " + pieces[p.type] : "empty"}" class="sq ${(x + y) % 2 ? "dark" : "light"} ${last.includes(sq) ? "last" : ""} ${selected === sq ? "selected" : ""} ${moves.includes(sq) ? (p ? "take" : "dot") : ""} ${p?.type === "k" && b.turn() === p.color && b.isCheck() ? "check" : ""}" ${interactive ? 'data-sq="' + sq + '"' : "disabled"}>${x === (side === "w" ? 0 : 7) ? "<em>" + r + "</em>" : ""}${y === (side === "w" ? 7 : 0) ? "<i>" + f + "</i>" : ""}${p ? `<svg viewBox="2 2 36 36" aria-hidden="true"><use href="#${p.color + p.type}"/></svg>` : ""}</button>`;
    });
  if (side === "b") cells.reverse();
  return '<div class="board">' + cells.join("") + "</div>";
}
function launch(ids, mode = "free") {
  if (!ids.length) return toast("No positions available yet.");
  run = { ids, idx: mode === "day" ? day().idx : 0, mode, score: 0 };
  setup();
  go(tab, "solve");
}
function setup() {
  task = get(s, run.ids[run.idx]);
  run.b = new Chess(task.fen);
  run.n = 0;
  run.help = !!(run.mode === "day" && day().assisted);
  run.last = task.last || "";
  run.complete = false;
  run.example = "";
  selected = hint = result = "";
  flip = false;
}
function currentMove() {
  const c = new Chess(run.b.fen());
  return c.move(task.line[run.n]);
}
function solvePage() {
  const side = task.fen.split(" ")[1],
    total = run.ids.length;
  return (
    back() +
    `<div class="playgrid"><div class="boardbox"><div class="between"><b>${run.complete ? "Position solved" : names[side] + " to move"}</b>${btn("flip", "Flip board", "Repeat2", "link")}</div>${board(run.b.fen(), flip ? (side === "w" ? "b" : "w") : side, run.last, !run.complete)}</div>
 <section class="card move"><div class="between"><span class="eyebrow">${run.mode === "day" ? "DAY " + day().n : "PRACTICE"}</span><small>${run.idx + 1} / ${total}</small></div>
 <progress max="${total}" value="${run.idx + (run.complete ? 1 : 0)}"></progress><h2>${topics[task.t]}</h2><p class="lead">${esc(task.q)}</p>
 <div aria-live="polite">${result ? `<p class="feedback ${run.complete ? "good" : ""}">${esc(result)}</p>` : ""}
 ${hint ? '<p class="muted">' + esc(hint) + "</p>" : ""}</div>
 ${run.complete ? `<p>${esc(task.why)}</p>${btn("next", run.idx + 1 === total ? (run.mode === "day" ? "Review session" : "Finish practice") : "Next position", "Check", "primary full")}` : `<small>Tap a piece, then its destination.</small><div class="actions">${btn("hint", "Hint", "Lightbulb")}${btn("reveal", "Show move", "Eye")}</div>`}</section></div>`
  );
}
function assist() {
  run.help = true;
  if (run.mode === "day") {
    day().assisted = true;
    save();
  }
}
function attempt(from, to, promotion = "q") {
  if (run.complete) return;
  const b = run.b,
    expected = currentMove();
  let m;
  try {
    m = b.move({ from, to, promotion });
  } catch {
    selected = "";
    assist();
    result =
      "That move isn’t legal. Check your king and the path of the piece.";
    draw();
    return;
  }
  selected = "";
  hint = "";
  if (m.san !== expected.san && !b.isCheckmate()) {
    const replies = b.moves({ verbose: true });
    const counter =
      replies.find((v) => v.san.endsWith("#")) ||
      replies.find((v) => v.captured && v.to === m.to) ||
      replies.find((v) => v.captured && v.captured !== "p");
    result = b.isStalemate()
      ? "Stalemate. Look for a move that gives check."
      : m.san +
        " is legal. " +
        (counter ? "Consider " + counter.san + " in reply. " : "") +
        "Try the move that fits this exercise.";
    b.undo();
    assist();
    draw();
    return;
  }
  run.n++;
  run.last = from + to;
  if (run.n < task.line.length && !b.isGameOver()) {
    const reply = b.move(task.line[run.n++]);
    run.last = reply.from + reply.to;
    result = "Good. Your opponent played " + reply.san + ". Finish the tactic.";
  }
  if (run.n >= task.line.length || b.isGameOver()) {
    run.complete = true;
    const ok = !run.help;
    if (ok) run.score++;
    record(s, task.id, ok);
    if (run.mode === "day") {
      day().answers.push(ok);
      day().idx++;
      day().assisted = false;
      if (day().idx === day().ids.length) day().step = 2;
    }
    result =
      (ok ? "Solved unaided. " : "Good recovery. Review tomorrow. ") +
      b.history().join("  ");
    save();
  }
  draw();
}
function square(sq) {
  const p = run.b.get(sq);
  if (p?.color === run.b.turn()) {
    selected = selected === sq ? "" : sq;
    draw();
  } else if (selected) {
    const promos = run.b
      .moves({ square: selected, verbose: true })
      .filter((m) => m.to === sq && m.promotion);
    if (promos.length)
      popup(
        '<h3>Promote to</h3><div class="actions">' +
          promos
            .map((m) =>
              btn("promote:" + sq + ":" + m.promotion, pieces[m.promotion]),
            )
            .join("") +
          "</div>",
      );
    else attempt(selected, sq);
  }
}
function begin() {
  if (day().play) return playDialog();
  if (step() === 0) go(0, "lesson");
  else if (step() === 1) launch(day().ids, "day");
  else go(0, "reflect");
}
function playDialog() {
  popup(`<h2>One rapid game</h2><p>Choose ${budget().game} minutes with no increment. Watch for checks before every move. Return here after the game to log it.</p>
 <a class="primary" href="https://www.chess.com/play/online" target="_blank" rel="noopener noreferrer">${icon("ExternalLink")} Open Chess.com</a><label>Result<select id="outcome"><option>Win</option><option>Draw</option><option>Loss</option></select></label><label>Where did you spend the most time?<textarea id="note"></textarea></label>${btn("finish", "Log finished game", "Check", "outline full")}`);
}
function finish() {
  if (day().step === rows().length) return go(0);
  if (!day().play && day().idx < 5) return begin();
  let note =
    ($("#outcome")?.value ? $("#outcome").value + " · " : "") +
    ($("#note")?.value.trim() || "");
  s.done.push({ title: day().title, n: day().n, note, date: dateKey() });
  day().step = rows().length;
  save();
  go(0);
  toast("Session saved. Take a break or explore Practice.");
}
function rating(value, source) {
  if (!Number.isInteger(value) || value < 1 || value > 5000)
    throw Error("Enter a rating between 1 and 5000.");
  if (value !== s.ratings.at(-1)?.value || dateKey() !== s.ratings.at(-1)?.date)
    s.ratings.push({ value, date: dateKey(), source });
  save();
}
function games() {
  return (
    title(
      "Game review",
      "Import completed games and turn missed moves into personal drills.",
    ) +
    `<section class="card between adaptive"><div><h3>${esc(s.profile.username || s.profile.name)}</h3><p>Chess.com Rapid · ${s.games.length} saved games</p></div><div class="actions">${btn("sync", busy ? "Working…" : "Sync Chess.com", "RefreshCw")}${btn("import", "Import PGN", "Upload", "primary")}</div></section>
 <div class="card gamelist"><h3>Completed games</h3>
 ${s.games.length ? s.games.map((g, i) => `<button class="row" data-act="game:${i}"><span class="tile green">${icon("Swords")}</span><span class="fill"><b>${esc(g.white)} vs ${esc(g.black)}</b><small>${esc(g.date)} · ${names[g.color]} · ${g.analysis ? g.analysis.length + " moments" : "Ready for review"}</small></span><b>${esc(g.result)}</b>${icon("ChevronRight")}</button>`).join("") : `<p>Use Sync to request your rating and up to 15 recent rapid games from Chess.com. If access is blocked, open a finished game in Chess.com, choose Share or Download, and copy its PGN here.</p><p>Stockfish runs locally on this device. Only review games after they are over.</p>`}
 </div>`
  );
}
function importDialog() {
  popup(`<h2>Import completed games</h2><p>Paste one or more PGNs, or choose a file. Auto uses the Chess.com username in your profile. If there is no match, White is assumed.</p>
 <input id="pgnfile" type="file" accept=".pgn,.txt"><label>Your side<select id="side"><option value="auto">Detect my side</option><option value="w">White</option><option value="b">Black</option></select></label>
 <label>PGN<textarea id="pgn" rows="5" placeholder='[White "Player"]&#10;…'></textarea></label><div id="err" role="alert"></div>${btn("loadpgn", "Import games", "Upload", "primary")}`);
}
function insert(g) {
  if (
    s.games.some(
      (x) =>
        x.white === g.white &&
        x.black === g.black &&
        x.first === g.first &&
        x.moves.join(" ") == g.moves.join(" "),
    )
  )
    return false;
  if (s.games.length >= 200)
    throw Error("Game library full. Export a backup before removing games.");
  s.games.unshift(g);
  return true;
}
function importPGN() {
  let added = 0,
    invalid = 0;
  for (const pgn of $("#pgn")
    .value.trim()
    .split(/\n\s*(?=\[Event\s)/)
    .slice(0, 200)
    .reverse()) {
    try {
      if (insert(gameFrom(pgn, $("#side").value, s.profile.username))) added++;
    } catch {
      invalid++;
    }
  }
  if (!added) {
    $("#err").textContent = invalid
      ? "Could not read a new game. Check the PGN, size and moves."
      : "This game is already saved.";
    return;
  }
  save();
  go(2);
  toast(added + " added" + (invalid ? " · " + invalid + " skipped" : ""));
}
async function sync() {
  if (!s.profile.username) {
    profileForm();
    if ($("#err"))
      $("#err").textContent =
        "Add your Chess.com username, save it, then select Sync again.";
    return;
  }
  const username = encodeURIComponent(s.profile.username.toLowerCase());
  if (busy) return toast("Another task is in progress.");
  busy = true;
  draw();
  let success = false,
    added = 0,
    error = false;
  async function read(path) {
    const res = await fetch(
      `https://api.chess.com/pub/player/${username}/${path}`,
      { signal: AbortSignal.timeout(13000), credentials: "omit" },
    );
    if (!res.ok) throw Error("Unavailable");
    return res.json();
  }
  try {
    const r = (await read("stats")).chess_rapid?.last?.rating;
    if (r) {
      rating(r, "Chess.com");
      success = true;
    }
  } catch {}
  try {
    let archives = (await read("games/archives")).archives;
    const all = [];
    for (const link of archives.slice(-6).reverse()) {
      let path = link.match(/games\/\d{4}\/\d{2}$/)?.[0];
      if (!path) continue;
      let { games } = await read(path);
      all.push(
        ...games
          .reverse()
          .filter(
            (g) => g.time_class === "rapid" && g.rules === "chess" && g.pgn,
          ),
      );
      if (all.length >= 15) break;
    }
    for (const g of all.slice(0, 15).reverse())
      try {
        if (insert(gameFrom(g.pgn, "auto", s.profile.username))) added++;
      } catch {}
  } catch {
    error = true;
  }
  busy = false;
  save();
  if (view === "home") draw();
  toast(
    (success ? "Rating synced. " : "Rating unavailable. ") +
      (error ? "Game sync blocked. Import a PGN." : added + " new games."),
  );
}
function openGame(i) {
  game = i;
  history = positions(s.games[i]);
  ply = 0;
  go(2, "game");
}
function replay() {
  const g = s.games[game],
    color = flip ? (g.color === "w" ? "b" : "w") : g.color;
  let m = ply ? new Chess(history[ply - 1]).move(g.moves[ply - 1]) : null;
  return (
    back() +
    `<div class="playgrid"><div class="boardbox"><div class="between"><b>${names[g.color]} · ${ply ? esc(g.moves[ply - 1]) : "Start"}</b>${btn("flip", "Flip board", "Repeat2", "link")}</div>
 ${board(history[ply], color, m ? m.from + m.to : "")}<div class="between controls">${btn("seek:0", "Start")}${btn("seek:" + Math.max(0, ply - 1), "", "ChevronLeft", "secondary", 'aria-label="Previous move"')}<small>${ply} / ${g.moves.length}</small>${btn("seek:" + Math.min(g.moves.length, ply + 1), "", "ChevronRight", "secondary", 'aria-label="Next move"')}${btn("seek:" + g.moves.length, "End")}</div></div>
 <section class="card move"><h3>${esc(g.white)} vs ${esc(g.black)}</h3><p>${esc(g.result)} · ${esc(g.date)}</p><div class="movelist">${g.moves.map((m, i) => btn("seek:" + (i + 1), (i % 2 ? "" : 1 + (i >> 1) + ". ") + esc(m), "", ply === i + 1 ? "chosen" : "")).join("")}</div>
 <h3>Critical moments</h3><p id="engineStatus">Stockfish 17.1 Lite · depth 10. Quick estimates for your side.</p>
 ${g.analysis ? (g.analysis.length ? g.analysis.map((a, i) => `<div class="line"><button class="link" data-act="seek:${a.i}">Move ${(a.i >> 1) + 1} · ${esc(a.played)} ${icon("Eye")}</button><p>${a.reply ? "Possible reply " + esc(a.reply) + ". " : ""}Try ${esc(a.best.join(" "))}.</p>${btn("correction:" + i, "Practise this position", "Puzzle")}</div>`).join("") : "<p>No large evaluation drops found at this depth.</p>") : btn("analyze", busy ? "Working…" : "Analyze my moves", "Brain", "primary")}
 <div class="actions">${btn("side", "Switch side", "Repeat2")}${btn("remove", "Remove game", "", "link")}</div></section></div>`
  );
}
async function reviewGame() {
  if (busy) return toast("Another task is in progress.");
  busy = true;
  const g = s.games[game];
  draw();
  try {
    g.analysis = await analyze(g, (p, n) => {
      if (view === "game" && g === s.games[game])
        $("#engineStatus").textContent =
          "Analyzing move " + (1 + (p >> 1)) + " of " + Math.ceil(n / 2) + "…";
    });
    for (const a of g.analysis) {
      let id =
        Object.keys(s.personal).find((k) => s.personal[k].fen === a.fen) ||
        "g" + Math.random().toString(36).slice(2);
      a.id = id;
      s.personal[id] = {
        id,
        t: 7,
        q:
          "You played " +
          a.played +
          ". Find Stockfish’s first choice in this position.",
        fen: a.fen,
        line: [a.best[0]],
        why:
          "Sample line: " +
          a.best.join(" ") +
          ". Compare this to " +
          a.played +
          (a.reply ? " " + a.reply : "") +
          ".",
      };
    }
    save();
    toast(g.analysis.length + " critical moments found.");
  } catch (e) {
    toast(e.message || "Analysis unavailable.");
  } finally {
    busy = false;
    if (view === "game" || view === "home") draw();
  }
}
function summary() {
  let moments = s.games
    .flatMap((g) =>
      (g.analysis || [])
        .slice(0, 2)
        .map((a) =>
          [
            g.white + " vs " + g.black,
            "FEN " + a.fen,
            "Played " + a.played + " · alternative " + a.best.join(" "),
          ].join("\n"),
        ),
    )
    .slice(0, 5);
  return [
    `Chess Lab | ${s.profile.name} | ${dateKey()}`,
    `Coach me for ${s.profile.minutes} minutes a day towards ${s.profile.goal} Rapid by ${s.profile.deadline}. Identify one habit and give me my next session. End with one assignment line for my app using exactly this format: Topic | coaching note under 400 characters. Choose one topic from ` +
      topics.slice(0, 7).join(", ") +
      ".",
    rate() +
      " Rapid (" +
      subtitle() +
      "), " +
      s.done.length +
      " sessions, " +
      due(s).length +
      " positions due.",
    ...topics.flatMap((t, i) => {
      let a = stats(s, i);
      return a.n
        ? [t + ": " + a.rate + "% unaided over " + a.n + " attempts"]
        : [];
    }),
    ...s.done.slice(-5).map((x) => x.title + " — " + x.note),
    ...moments,
  ].join("\n");
}
function coach() {
  const weak = topics
    .map((t, i) => ({ t, i, ...stats(s, i) }))
    .filter((a) => a.n)
    .sort((a, b) => a.rate - b.rate)[0];
  popup(`<h2>Coach notebook</h2>${s.assignment && s.assignment.until >= day().n ? '<p class="feedback good">Through day ' + s.assignment.until + " · " + topics[s.assignment.t] + "<br>" + esc(s.assignment.note) + "</p>" : ""}<p>${weak ? "Focus on " + weak.t.toLowerCase() + ". " + notes[weak.i] : notes[6]}</p><p>Missed drills return in one day. Unaided solves come back after 3, 7, 14, 30, 60 and 90 days. Later sessions use your accuracy and saved game positions.</p>
 <label>Share with your coach<textarea id="summary" readonly rows="6">${esc(summary())}</textarea></label>
 <p>Review player names and notes before pasting this into your coaching chat. The app adapts locally and does not send chat messages.</p><div class="actions">${btn("copy", "Copy summary", "Copy", "primary")}${btn("assign", "Add assignment", "BookOpen")}</div>`);
}
function profile() {
  const p = s.profile;
  let others = [];
  try {
    others = store.list().filter((x) => x.id !== activeId);
  } catch {}
  popup(`<h2>${esc(p.name)}</h2><p>${p.username ? esc(p.username) + " · " : ""}Rapid · ${p.minutes} min a day · Goal ${p.goal}</p>
  <div class="actions">${btn("editPlayer", "Edit profile", "SlidersHorizontal")}${btn("rating", "Update rating", "Target")}${btn("coach", "Coach notebook", "BookOpen")}</div>
  <h3>Profiles on this device</h3>
  ${others.map((x) => `<button class="row" data-act="switchPlayer:${x.id}"><span class="avatar">${esc(x.name[0].toUpperCase())}</span><span class="fill"><b>${esc(x.name)}</b><small>${esc(x.username || "Local player")} · Goal ${x.goal}</small></span>${icon("ChevronRight")}</button>`).join("")}
  <div class="actions">${btn("newPlayer", "Add profile", "GraduationCap", "outline")}</div>
  <h3>Local data</h3><p>Profiles are separate, but anyone using this browser can switch between them. Export this profile before moving devices or clearing browser data.</p>
  <div class="actions">${btn("backup", "Export backup", "Download")}${btn("restore", "Restore backup", "Upload")}</div><input hidden type="file" id="datafile" accept=".json">
  ${btn("credits", "Credits and licenses", "", "link")}`);
}
function profileForm(create = false) {
  if (busy) return toast("Wait for the current operation to finish.");
  const p = create ? defaults() : s.profile;
  popup(`<h2>${create ? "New profile" : "Your training plan"}</h2>
 <p>Set a goal for your rapid games. You can adjust your plan at any time.</p>
 <form id="playerForm" data-create="${create}">
 <label>Display name<input name="name" required maxlength="32" placeholder="Your name or nickname" value="${esc(!create && p.name !== "Guest" ? p.name : "")}"></label>
 <label>Chess.com username <small>Optional · Used only when you sync or match a PGN.</small><input name="username" spellcheck="false" autocomplete="off" autocapitalize="none" maxlength="32" placeholder="Username" value="${esc(p.username)}"></label>
 <div class="fields">
 <label>Starting rating<input required name="start" type="number" min="1" max="5000" value="${p.start}"></label>
 <label>Target rating<input required name="goal" type="number" min="1" max="5000" value="${p.goal}"></label>
 </div>
 <label>Goal date<input type="date" name="deadline" required value="${p.deadline}"></label>
 <label>Daily time<select name="minutes">${budgets.map((n) => `<option value="${n}" ${n === p.minutes ? "selected" : ""}>${n} minutes</option>`).join("")}</select></label>
 <p id="err" role="alert"></p>
 <button type="submit" class="primary full">${create ? "Create profile" : "Save profile"}</button>
 </form>`);
}
function ensureAvailable(p, id) {
  if (
    store
      ?.list()
      .some((a) => a.id !== id && a.name.toLowerCase() === p.name.toLowerCase())
  )
    throw Error("Choose a different display name for this device.");
}
function activate(id) {
  if (busy) return toast("Wait for the current operation to finish.");
  if (!storageOk || !store)
    return toast("Export a backup before switching profiles.");
  try {
    s = store.activate(id);
    activeId = id;
    run = task = restore = null;
    history = [];
    ply = game = 0;
    go(0);
    toast("Training as " + s.profile.name);
  } catch {
    toast("Unable to switch profiles. Check local storage.");
  }
}
document.addEventListener("submit", (event) => {
  const form = event.target;
  if (form.id !== "playerForm") return;
  event.preventDefault();
  if (busy) return toast("Wait for the current operation to finish.");
  try {
    const values = Object.fromEntries(new FormData(form));
    for (const k of ["start", "goal", "minutes"]) values[k] = Number(values[k]);
    const p = validateProfile(values),
      create = form.dataset.create === "true";
    ensureAvailable(p, create ? null : activeId);
    if (create) {
      if (!storageOk || !store)
        throw Error("Local storage is required to add profiles.");
      const id = crypto.randomUUID();
      store.save(id, fresh(p));
      activate(id);
    } else {
      s.profile = p;
      s.configured = true;
      save();
      $("#modal").close();
      draw();
      if (storageOk) toast("Profile saved");
    }
  } catch (e) {
    $("#err").textContent = e.message;
  }
});

function backup() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(s)], { type: "application/json" }),
  );
  a.download =
    "chess-lab-" +
    s.profile.name.replace(/[^a-zA-Z0-9_-]/g, "_") +
    "-" +
    dateKey() +
    ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
let restore;
async function loadFile(el) {
  if (!el.files[0]) return;
  try {
    if (el.files[0].size > 8000000) throw Error();
    const content = await el.files[0].text();
    if (el.id === "pgnfile") {
      $("#pgn").value = content;
      return;
    }
    const r = JSON.parse(content);
    if (
      r.version !== 1 ||
      !["games", "log", "ratings", "done"].every((k) => Array.isArray(r[k])) ||
      !r.cards ||
      !r.personal ||
      !Array.isArray(r.day.ids) ||
      !r.day.ids.every(
        (id) =>
          typeof id === "string" &&
          /^(?:c?[0-9]+|g[a-z0-9]+)$/.test(id) &&
          get(r, id),
      ) ||
      r.ratings.some((a) => !Number.isInteger(a.value)) ||
      !Number.isInteger(r.day.n) ||
      !Number.isInteger(r.day.step) ||
      !Number.isInteger(r.day.idx) ||
      typeof r.day.t !== "number"
    )
      throw Error();
    for (const [id, p] of Object.entries(r.personal)) {
      if (!/^g[a-z0-9]+$/.test(id) || p.id !== id || p.t !== 7) throw Error();
      new Chess(p.fen).move(p.line[0]);
    }
    for (const g of r.games) {
      positions(g);
      if (g.analysis?.some((a) => !Number.isInteger(a.i) || !r.personal[a.id]))
        throw Error();
    }
    if (
      r.assignment &&
      (!Number.isInteger(r.assignment.until) ||
        !Number.isInteger(r.assignment.t) ||
        !Number.isInteger(r.assignment.after) ||
        !topics[r.assignment.t] ||
        r.assignment.t === 7)
    )
      throw Error();
    if (
      r.log.some(
        (a) => !Number.isInteger(a.t) || !/^\d{4}-\d{2}-\d{2}$/.test(a.date),
      ) ||
      r.day.t < 0 ||
      r.day.t > 6 ||
      !Array.isArray(r.day.answers)
    )
      throw Error();
    r.profile = validateProfile(r.profile || s.profile);
    ensureAvailable(r.profile, activeId);
    restore = r;
    popup(
      "<h2>Restore backup?</h2><p>This replaces the active profile only. The restored profile will be called " +
        esc(r.profile.name) +
        ", with " +
        r.done.length +
        " completed sessions and " +
        r.games.length +
        " games from your backup.</p>" +
        btn("confirmRestore", "Replace local progress", "Upload", "primary"),
    );
  } catch {
    toast(
      "Check the backup format, size and profile name. Names must be unique.",
    );
  }
}
document.addEventListener("input", (e) => {
  if (e.target.id === "note" && view === "reflect") {
    day().draft = e.target.value;
    save();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.type === "file") loadFile(e.target);
});
document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-act],[data-sq]");
  if (!el) return;
  if (el.dataset.sq) return square(el.dataset.sq);
  const [a, x, y] = el.dataset.act.split(":"),
    i = Number(x);
  switch (a) {
    case "tab":
      go(i);
      break;
    case "editPlayer":
      profileForm();
      break;
    case "newPlayer":
      profileForm(true);
      break;
    case "switchPlayer":
      activate(x);
      break;
    case "profile":
      profile();
      break;
    case "assign":
      popup(
        `<h2>Coach assignment</h2><p>Paste the assignment line from our coaching chat. It will focus three training sessions over the next seven training days. Your current session stays intact.</p><label>Topic and habit<textarea id="assignment" maxlength="450" placeholder="Knight forks | Check every knight jump before moving your queen."></textarea></label><small>${topics.slice(0, 7).join(" · ")}</small><p id="err"></p>${btn("apply", "Save assignment", "Save", "primary")}`,
      );
      break;
    case "apply":
      try {
        s.assignment = {
          ...parseAssignment($("#assignment").value),
          until: day().n + 7,
          after: day().n,
        };
        save();
        coach();
      } catch (e) {
        $("#err").textContent = e.message;
      }
      break;
    case "close":
      $("#modal").close();
      break;
    case "coach":
      coach();
      break;
    case "copy": {
      const el = $("#summary");
      el.select();
      try {
        await navigator.clipboard.writeText(el.value);
        toast("Summary copied.");
      } catch {
        toast(
          document.execCommand("copy")
            ? "Summary copied."
            : "Copy the selected text.",
        );
      }
      break;
    }
    case "rating":
      popup(
        '<h2>Rapid rating</h2><label>Current Chess.com Rapid rating<input id="value" inputmode="numeric" type="number" value="' +
          rate() +
          '" min="1" max="5000"></label><p id="err"></p>' +
          btn("saveRating", "Save rating", "Save", "primary"),
      );
      break;
    case "saveRating":
      try {
        rating(Number($("#value").value), "Manual update");
        $("#modal").close();
        draw();
      } catch (e) {
        $("#err").textContent = e.message;
      }
      break;
    case "begin":
      begin();
      break;
    case "advance":
      s.day = makeDay(s, day().n + 1);
      save();
      go(0);
      break;
    case "stage":
      if (day().play) {
        if (step()) go(2);
        else playDialog();
      } else if (!i) go(0, "lesson");
      else if (i === 1) {
        if (day().idx === 5) launch(day().ids);
        else {
          day().step = 1;
          save();
          begin();
        }
      } else if (day().idx === 5) go(0, "reflect");
      else toast("Solve today’s positions to unlock reflection.");
      break;
    case "lessonDone":
      if (day().idx === 5) go(0, "reflect");
      else {
        day().step = 1;
        save();
        begin();
      }
      break;
    case "finish":
      finish();
      break;
    case "again":
      launch([x], "again");
      break;
    case "practice":
      launch(pick(s, x === "mix" ? null : i));
      break;
    case "flip":
      flip = !flip;
      draw();
      break;
    case "promote":
      $("#modal").close();
      attempt(selected, x, y);
      break;
    case "hint": {
      assist();
      const m = currentMove();
      hint =
        "Look at the " +
        pieces[m.piece] +
        " on " +
        m.from +
        ". " +
        (m.san.includes("#")
          ? "Find a check that leaves no escape."
          : m.captured
            ? "Look for a capture."
            : "Check its destination for danger.");
      draw();
      break;
    }
    case "reveal": {
      assist();
      const m = currentMove();
      hint = "Play " + m.san + " (" + m.from + " to " + m.to + ").";
      selected = m.from;
      draw();
      break;
    }
    case "next":
      if (++run.idx === run.ids.length) {
        if (run.mode === "day" || run.mode === "again") go(0, "reflect");
        else {
          if (run.mode === "game") go(2, "game");
          else go(tab);
          toast(run.score + " of " + run.ids.length + " solved unaided.");
        }
      } else {
        setup();
        draw();
        window.scrollTo(0, 0);
      }
      break;
    case "import":
      if (busy) return toast("Wait for the current operation to finish.");
      importDialog();
      break;
    case "loadpgn":
      importPGN();
      break;
    case "sync":
      sync();
      break;
    case "game":
      openGame(i);
      break;
    case "seek":
      ply = i;
      draw();
      $(".chosen")?.scrollIntoView({ block: "nearest" });
      break;
    case "analyze":
      reviewGame();
      break;
    case "correction":
      launch([s.games[game].analysis[i].id], "game");
      break;
    case "side":
      if (!busy) {
        let g = s.games[game];
        g.color = g.color === "w" ? "b" : "w";
        delete g.analysis;
        save();
        openGame(game);
      } else toast("Wait for analysis to finish.");
      break;
    case "remove":
      if (!busy)
        popup(
          "<h2>Remove this game?</h2><p>Practised positions stay in your training bank.</p>" +
            btn("delete", "Remove game", "", "primary"),
        );
      else toast("Wait for analysis to finish.");
      break;
    case "delete":
      s.games.splice(game, 1);
      save();
      go(2);
      break;
    case "backup":
      backup();
      break;
    case "restore":
      if (!busy) $("#datafile").click();
      else toast("Wait for analysis to finish.");
      break;
    case "confirmRestore":
      if (busy) return toast("Wait for analysis to finish.");
      s = restore;
      restore = null;
      save();
      go(0);
      break;
    case "credits":
      popup(
        '<h2>Credits</h2><p>Standard pieces by Cburnett and Rfc1394, adapted by shaack, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. Stockfish.js 17.1 by Chess.com and the Stockfish contributors, GPLv3. <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">Engine source</a>.</p><pre>' +
          esc($("#licenses").textContent) +
          "</pre>",
      );
      break;
  }
});
document.addEventListener("keydown", (e) => {
  if ($("#modal").open || view !== "game") return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    ply = Math.max(
      0,
      Math.min(history.length - 1, ply + (e.key === "ArrowLeft" ? -1 : 1)),
    );
    draw();
  }
});
draw();
if (location.protocol === "https:" && "serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() =>
      toast("Offline installation unavailable. You can still train online."),
    );
}
