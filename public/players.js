import { createReview } from "./review.js";

import { edition } from "./edition.js";

const key = "knowledge-beam." + edition.storage + ".players.v1";

export function createPlayers(storage) {
  let data = { active: "guest", players: [{ id: "guest", name: "Hráč 1" }] };
  let saved = true;
  const reviews = new Map();
  try {
    const raw = (storage ?? globalThis.localStorage).getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!parsed.players.every(p => typeof p.id === "string" && typeof p.name === "string") ||
          !parsed.players.some(p => p.id === parsed.active)) throw Error();
      data = parsed;
    }
  } catch { saved = false; }

  const current = () => data.players.find(p => p.id === data.active);

  function save() {
    try {
      (storage ?? globalThis.localStorage).setItem(key, JSON.stringify(data));
      saved = true;
    } catch { saved = false; }
  }

  function select(id) {
    if (!data.players.some(p => p.id === id)) return;
    data.active = id;
    save();
  }

  function namePlayer(input, add) {
    const name = input.trim().replace(/\s+/g, " ");
    if (!name || name.length > 32) return "Zadej jméno do 32 znaků.";
    if (data.players.some(p => (add || p !== current()) && p.name.toLowerCase() === name.toLowerCase())) {
      return "Tohle jméno už někdo používá.";
    }
    if (add) {
      const id = "player-" + crypto.getRandomValues(new Uint32Array(3)).join("-");
      data.players.push({ id, name });
      data.active = id;
    } else current().name = name;
    save();
  }

  function configure(settings) {
    Object.assign(current(), settings);
    save();
  }

  function review() {
    const { id } = current();
    if (!reviews.has(id)) reviews.set(id, createReview(id, storage));
    return reviews.get(id);
  }

  return { current, list: data.players, namePlayer, select, review, configure, saved: () => saved };
}
