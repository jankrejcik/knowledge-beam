import { createLearning } from "./learning.js";
import { edition } from "./edition.js";

const pageSize = 128;

export function celebrationLevel(count) {
  if (!count) return 0;
  if (count === 3) return 2;
  return [10, 15, 20, 30].includes(count) || count % 50 === 0 ? 3 : 1;
}

// Zero = unseen. A leading 1 marks the start of up to seven grades,
// newest in bit 0 (known = 1). Keep the marker when the byte fills up.
function append(history, grade) {
  const bits = ((history || 1) << 1) | Number(grade === "known");
  return bits > 255 ? 128 | (bits & 127) : bits;
}

// v1 identified translations by the entire phrase, including the possessive.
const legacyPhrases = new Map([
  ["finish the homework", "finish your homework"],
  ["clean the room", "clean your room"],
  ["find the keys", "find your keys"],
  ["charge the phone", "charge your phone"],
  ["forget the umbrella", "forget your umbrella"],
]);

// Permanent card IDs retain the v1 keys for revised example phrases and sentences.
const legacyExamples = new Map([
  ["look up a word in a dictionary", 6014, 6015],
  ["Anna looks up a word in a dictionary.", 7014],
  ["My friends look up a word in a dictionary.", 7015],
  ["persuade a friend to join in", 9462, 9463],
  ["rent a bike for a day", 9550, 9551],
  ["he used to walk to school", 9712, 9713],
  ["walk to school with friends", 9722, 9723],
  ["Dad persuades a friend to join in.", 10462],
  ["The children persuade a friend to join in.", 10463],
  ["My brother rents a bike for a day.", 10550],
  ["We rent a bike for a day.", 10551],
  ["He walks to school with friends.", 10722],
  ["I walk to school with friends.", 10723],
  ["a hotel situated by the sea", 12702, 12703],
  ["go horse-riding in the hills", 14300, 14301],
  ["a security guard at the gate", 15284, 15285],
  ["get dressed before breakfast on school days", 16222, 16223],
  ["what do you do in your free time?", 16406, 16407],
  ["ask at the lost property office", 16414, 16415],
  ["leave a spare key with a neighbour", 16420, 16421],
  ["a first aid kit in the car", 16432, 16433],
  ["a flat tyre on my bike", 16434, 16435],
  ["tell the waiter about a food allergy", 16436, 16437],
  ["put the leftovers in the fridge", 16440, 16441],
  ["feel homesick on the first night", 16500, 16501],
  ["catch up with friends over coffee", 16612, 16613],
  ["get together with friends at the weekend", 16616, 16617],
  ["drop off a parcel at the post office", 16624, 16625],
  ["take back the shoes to the shop", 16640, 16641],
  ["move out at the end of June", 16644, 16645],
  ["She gets dressed before breakfast on school days.", 17222],
  ["They get dressed before breakfast on school days.", 17223],
  ["She catches up with friends over coffee.", 17612],
  ["They catch up with friends over coffee.", 17613],
  ["She gets together with friends at the weekend.", 17616],
  ["They get together with friends at the weekend.", 17617],
  ["She drops off a parcel at the post office.", 17624],
  ["They drop off a parcel at the post office.", 17625],
  ["She takes back the shoes to the shop.", 17640],
  ["They take back the shoes to the shop.", 17641],
  ["She moves out at the end of June.", 17644],
  ["They move out at the end of June.", 17645],
  ["spend the day at the beach", 19008, 19009],
  ["go for a walk in the morning", 19034, 19035],
  ["go to the shop on foot", 19052, 19053],
  ["arrive on time for the lesson", 19054, 19055],
  ["leave the house in a hurry", 19056, 19057],
].flatMap(([phrase, ...ids]) => ids.map(id => [id, phrase])));

function legacyHistory(storage, card) {
  const category = card.forms ? "irregular" : card.base ? "grammar" : card.reverse ? "cs" : "en";
  const key = phrase => "knowledge-beam.english.v1:" + JSON.stringify([category, phrase, card.english]);
  const previous = legacyExamples.get(card.id);
  const earlier = legacyPhrases.get(previous ?? card.en);
  const saved = storage.getItem(key(card.en || card.base)) ??
    (previous ? storage.getItem(key(previous)) : null) ??
    (earlier ? storage.getItem(key(earlier)) : null);
  const stats = JSON.parse(saved);
  if (!stats || !["known", "missed"].includes(stats.last)) return 0;
  // v1 only recorded totals and the last grade. Approximate earlier
  // answers by their success rate, leaving the original totals intact.
  const total = stats.known + stats.missed - 1;
  const rate = total > 0 ? (stats.known - Number(stats.last === "known")) / total : 0;
  let history = 0;
  for (let i = 1; i <= Math.min(total, 6); i++) {
    history = append(history, Math.round(i * rate) > Math.round((i - 1) * rate) ? "known" : "missed");
  }
  return append(history, stats.last);
}

export function createReview(profile = "guest", storage) {
  const prefix = "knowledge-beam." + edition.storage + ".v2:" + encodeURIComponent(profile) + ":";
  const learning = createLearning(prefix, storage);
  const pending = new Map();
  const pages = new Map();
  const activity = new Map();
  const session = { known: 0, missed: 0, retries: 0, fixed: 0 };
  const counterKey = prefix + "counts";
  const streakKey = prefix + "streaks";
  let unsaved = false;
  let streaks = {};
  let pendingStreaks = false;

  function readStreaks() {
    if (pendingStreaks) return;
    try {
      const saved = JSON.parse((storage ?? globalThis.localStorage).getItem(streakKey));
      if (saved && typeof saved === "object" && !Array.isArray(saved)) streaks = saved;
    } catch { unsaved = true; }
  }

  function getStreak(topic) {
    const { current, best } = streaks[topic] ?? {};
    if (Number.isSafeInteger(current) && current >= 0 && Number.isSafeInteger(best) && best >= current) {
      return { current, best };
    }
    return { current: 0, best: 0 };
  }

  function streak(topic = "overall") {
    readStreaks();
    return getStreak(topic);
  }

  function updateStreaks(topic, grade) {
    readStreaks();
    // In mixed practice, other topics neither extend nor break this topic's run.
    for (const key of topic ? ["overall", topic] : ["overall"]) {
      const previous = getStreak(key);
      const current = grade === "known" ? previous.current + 1 : 0;
      streaks[key] = { current, best: Math.max(previous.best, current) };
    }
    try {
      (storage ?? globalThis.localStorage).setItem(streakKey, JSON.stringify(streaks));
      pendingStreaks = false;
    } catch { pendingStreaks = true; }
  }

  function totals() {
    try {
      const raw = (storage ?? globalThis.localStorage).getItem(counterKey);
      const [known, missed] = raw === null ? [0, 0] : JSON.parse(raw);
      if ([known, missed].every(n => Number.isSafeInteger(n) && n >= 0)) return { known, missed };
    } catch { /* Session counts remain available. */ }
    return null;
  }

  function page(id) {
    const key = prefix + Math.floor(id / pageSize);
    const store = storage ?? globalThis.localStorage;
    const raw = store.getItem(key);
    const cached = pages.get(key);
    if (cached?.raw === raw) return cached;
    const bytes = raw === null ? new Uint8Array(pageSize) : Uint8Array.from(atob(raw), c => c.charCodeAt(0));
    if (bytes.length !== pageSize) throw new Error("Invalid review page");
    const result = { key, bytes, store, raw };
    pages.set(key, result);
    return result;
  }

  function history(card) {
    if (pending.has(card.id)) return pending.get(card.id);
    try {
      const { bytes, store } = page(card.id);
      return bytes[card.id % pageSize] || (profile === "guest" && edition.storage === "english" ? legacyHistory(store, card) : 0);
    } catch {
      return 0;
    }
  }

  function lastPlayed(topic) {
    try {
      const saved = Number((storage ?? globalThis.localStorage).getItem(prefix + "last:" + topic));
      return Math.max(saved || 0, activity.get(topic) || 0);
    } catch { return activity.get(topic) || 0; }
  }

  function record(card, grade) {
    const planned = learning.record(card, grade);
    updateStreaks(card.topic, grade);
    session[grade]++;
    if (card.retry) {
      session.retries++;
      if (grade === "known") session.fixed++;
    }
    if (card.topic) {
      const now = Date.now();
      activity.set(card.topic, now);
      try {
        (storage ?? globalThis.localStorage).setItem(prefix + "last:" + card.topic, String(now));
      } catch { unsaved = true; }
    }
    try {
      const counts = totals();
      if (!counts) throw new Error("Cannot read counts");
      counts[grade]++;
      (storage ?? globalThis.localStorage).setItem(counterKey, JSON.stringify([counts.known, counts.missed]));
    } catch {
      unsaved = true;
    }
    const value = append(history(card), grade);
    try {
      const { key, bytes: source, store } = page(card.id);
      const bytes = source.slice();
      bytes[card.id % pageSize] = value;
      store.setItem(key, btoa(String.fromCharCode(...bytes)));
      pending.delete(card.id);
    } catch {
      pending.set(card.id, value);
      return false;
    }
    return planned;
  }

  function weight(card) {
    let bits = history(card);
    let score = 0;
    let factor = 1;
    while (bits > 1) {
      score += (bits & 1 ? 1 : -1) * factor;
      bits >>= 1;
      factor *= 0.6;
    }
    return 2 ** -score;
  }

  function grades(card) {
    const result = [];
    for (let bits = history(card); bits > 1; bits >>= 1) result.unshift(Boolean(bits & 1));
    return result;
  }

  function inspect(card) {
    const offset = card.id % pageSize;
    const value = history(card);
    const key = prefix + Math.floor(card.id / pageSize);
    let stored = null;
    let source = "Úložiště nelze přečíst";
    try {
      const { bytes, raw } = page(card.id);
      stored = raw === null ? null : bytes[offset];
      source = stored ? "Uloženo ve v2" : value ? "Odhad z v1" : "Bez historie";
    } catch { /* Show the effective value separately. */ }
    if (pending.has(card.id)) source = "Změna jen v paměti";
    return { key, offset, pageSize, stored, value, source };
  }

  return { record, weight, grades, inspect, session, totals, lastPlayed, streak, learning,
    incomplete: () => unsaved || pendingStreaks || pending.size > 0 || learning.incomplete() };
}
