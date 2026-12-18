import { dateKey, makeDay } from "./coach.js";

const prefix = "chess-lab:player:";
const active = "chess-lab:active";
export const budgets = [20, 30, 45, 60];
export function splitBudget(minutes) {
  const learn = Math.round(minutes / 6),
    train = Math.round(minutes / 2);
  return {
    learn,
    train,
    review: minutes - learn - train,
    game: minutes >= 60 ? 30 : minutes >= 30 ? 15 : 10,
  };
}
export function defaults(today = new Date()) {
  const target = new Date(today);
  target.setDate(1);
  target.setMonth(target.getMonth() + 7);
  target.setDate(0);
  target.setDate(Math.min(today.getDate(), target.getDate()));
  return {
    name: "Guest",
    username: "",
    start: 800,
    goal: 1200,
    deadline: dateKey(target),
    minutes: 30,
  };
}
export function validateProfile(input) {
  const { name, username, start, goal, deadline, minutes } = input;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 32)
    throw Error("Enter a display name of 1–32 characters.");
  if (
    typeof username !== "string" ||
    (username.trim() && !/^[a-z0-9_-]{2,32}$/i.test(username.trim()))
  )
    throw Error("Enter your Chess.com username, without a link or @.");
  for (const n of [start, goal])
    if (!Number.isInteger(n) || n < 1 || n > 5000)
      throw Error("Enter whole ratings from 1 to 5000.");
  if (!budgets.includes(minutes)) throw Error("Select a daily practice time.");
  if (
    typeof deadline !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(deadline) ||
    !Number.isFinite(Date.parse(deadline)) ||
    new Date(deadline).toISOString().slice(0, 10) !== deadline
  )
    throw Error("Choose a valid goal date.");
  return {
    name: name.trim(),
    username: username.trim(),
    start,
    goal,
    deadline,
    minutes,
  };
}
export function fresh(profile = defaults()) {
  const state = {
    version: 1,
    profile: validateProfile(profile),
    log: [],
    ratings: [],
    done: [],
    personal: {},
    games: [],
    cards: {},
    day: null,
  };
  state.day = makeDay(state, 1);
  return state;
}
export function profileStore(db) {
  const valid = (id) => typeof id === "string" && /^[a-z0-9-]{1,64}$/i.test(id);
  function load(id) {
    if (!valid(id)) throw Error("Invalid profile");
    const state = JSON.parse(db.getItem(prefix + id));
    if (!state) throw Error("Profile unavailable");
    state.profile = validateProfile(state.profile);
    return state;
  }
  function save(id, state) {
    if (!valid(id)) throw Error("Invalid profile");
    db.setItem(prefix + id, JSON.stringify(state));
  }
  function activate(id) {
    const value = load(id);
    db.setItem(active, id);
    return value;
  }
  function list() {
    const profiles = [];
    for (let i = 0; i < db.length; i++) {
      const k = db.key(i);
      if (!k?.startsWith(prefix)) continue;
      const id = k.slice(prefix.length);
      try {
        profiles.push({ id, ...load(id).profile });
      } catch {}
    }
    return profiles;
  }
  return { load, save, activate, list, current: () => db.getItem(active) };
}
