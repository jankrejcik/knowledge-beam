const pageSize = 128;

// Zero = unseen. A leading 1 marks the start of up to seven grades,
// newest in bit 0 (known = 1). Keep the marker when the byte fills up.
function append(history, grade) {
  const bits = ((history || 1) << 1) | Number(grade === "known");
  return bits > 255 ? 128 | (bits & 127) : bits;
}

function legacyHistory(storage, card) {
  const category = card.forms ? "irregular" : card.base ? "grammar" : card.reverse ? "cs" : "en";
  const key = "knowledge-beam.english.v1:" + JSON.stringify([category, card.en || card.base, card.english]);
  const stats = JSON.parse(storage.getItem(key));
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
  const prefix = "knowledge-beam.english.v2:" + encodeURIComponent(profile) + ":";
  const pending = new Map();
  const pages = new Map();
  const activity = new Map();
  const session = { known: 0, missed: 0, retries: 0, fixed: 0 };
  const counterKey = prefix + "counts";
  let unsaved = false;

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
      return bytes[card.id % pageSize] || (profile === "guest" ? legacyHistory(store, card) : 0);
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
    return true;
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

  return { record, weight, grades, inspect, session, totals, lastPlayed, incomplete: () => unsaved || pending.size > 0 };
}
