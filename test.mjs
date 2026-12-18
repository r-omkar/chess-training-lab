import assert from "node:assert/strict";
import { Chess } from "chess.js";
import {
  drills,
  makeDay,
  record,
  stats,
  pick,
  due,
  gameFrom,
  positions,
  dayNum,
} from "./src/coach.js";
const s = { personal: {}, cards: {}, log: [] };
assert.equal(Object.keys(drills).length, 612);
for (let p of Object.values(drills)) {
  const b = new Chess(p.fen);
  for (let san of p.line) {
    assert(!b.isGameOver(), p.id);
    const m = b.move(san);
    assert.equal(san, m.san, p.id);
    if (p.t === 0 || p.t === 5) {
      assert.equal(m.captured, p.t === 0 ? "q" : "r");
      assert(!b.moves({ verbose: true }).some((reply) => reply.to === m.to));
    }
  }
  if (p.t === 2 || p.t === 3) assert(b.isCheckmate(), p.id);
  if (p.t === 1)
    assert.equal(b.history({ verbose: true }).at(-1).captured, "q");
}
assert.deepEqual(makeDay(s, 1).ids, ["c0", "c1", "c2", "c3", "c4"]);
record(s, "c3", false);
assert.equal(s.cards.c3.due, dayNum() + 1);
record(s, "c2", true);
assert.equal(s.cards.c2.due, dayNum() + 3);
s.cards.c3.due--;
assert.deepEqual(due(s), ["c3"]);
assert.equal(pick(s, null)[0], "c3");
assert.equal(stats(s).rate, 50);
for (let day = 1; day <= 182; day++) {
  const d = makeDay(s, day);
  assert.equal(new Set(d.ids).size, 5);
  if (!d.play) d.ids.forEach((id, i) => record(s, id, (day + i) % 4 !== 0));
}
const g = gameFrom(
  '[White "Opponent"]\n[Black "ExamplePlayer"]\n[Result "0-1"]\n\n1. f3 {[%clk 0:14:58]} e5 2. g4 Qh4# 0-1',
  "auto",
  "exampleplayer",
);
assert.equal(g.color, "b");
assert.equal(positions(g).length, 5);
assert(new Chess(positions(g).at(-1)).isCheckmate());
assert.throws(() => gameFrom("incorrect game"));
console.log(
  "All solutions legal, 182 sessions valid, scheduling, PGN and replay tests passed.",
);
import { parseAssignment } from "./src/coach.js";
s.assignment = {
  ...parseAssignment("Knight forks | Watch for a double attack."),
  after: 1,
  until: 8,
};
assert.deepEqual(
  [2, 3, 4, 5, 6, 7, 8].filter((i) => makeDay(s, i).coach),
  [3, 6, 8],
);
assert.throws(() => parseAssignment("unknown | skip"));

import {
  profileStore,
  defaults,
  validateProfile,
  fresh,
  splitBudget,
  budgets,
} from "./src/profiles.js";
const db = new Map();
const profiles = profileStore({
  get length() {
    return db.size;
  },
  key(i) {
    return [...db.keys()][i];
  },
  setItem: (k, v) => db.set(k, v),
  getItem: (k) => db.get(k) ?? null,
});
const plan = defaults(new Date(2031, 7, 31));
assert.equal(plan.deadline, "2032-02-29");
for (const [field, value] of [
  ["username", "bad/handle"],
  ["name", " "],
  ["start", 0],
  ["deadline", "2030-02-30"],
  ["goal", 5001],
  ["minutes", 1],
]) {
  assert.throws(() => validateProfile({ ...plan, [field]: value }));
}
const first = fresh({
  ...plan,
  name: "Player One",
  username: "ExamplePlayer",
  minutes: 20,
});
const second = fresh({
  ...plan,
  name: "Player Two",
  username: "Opponent",
  goal: 1600,
  minutes: 45,
});
record(first, "c1", false);
first.games.push(g);
first.day.idx = 1;
first.assignment = {
  ...parseAssignment("Loose pieces | Count defenders."),
  after: 1,
  until: 8,
};
first.done.push({ title: "Warm up", note: "Sample reflection" });
profiles.save("one", first);
profiles.save("two", second);
assert.equal(profiles.list().length, 2);
const other = profiles.activate("two");
assert.equal(profiles.current(), "two");
assert.equal(other.games.length + other.done.length + other.log.length, 0);
assert.equal(other.assignment, undefined);
assert.equal(other.profile.goal, 1600);
assert.equal(other.day.idx, 0);
assert.deepEqual(profiles.activate("one"), first);
assert.equal(gameFrom(g.pgn, "auto", other.profile.username).color, "w");
assert.equal(gameFrom(g.pgn, "auto", first.profile.username).color, "b");
assert.equal(gameFrom(g.pgn, "w", first.profile.username).color, "w");
assert.equal(gameFrom(g.pgn, "auto").color, "w");
assert.throws(() => profiles.activate("unknown"));
assert.equal(profiles.current(), "one");
for (const min of budgets) {
  const { learn, train, review, game } = splitBudget(min);
  assert.equal(learn + train + review, min);
  assert(game * 2 <= min);
}
console.log(
  "Profile isolation, goal dates, budgets, PGN side detection and coaching history passed.",
);
