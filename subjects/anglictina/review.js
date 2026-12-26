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

  function record(card, grade) {
    const value = append(history(card), grade);
    try {
      const { key, bytes: source, store } = page(card.id);
      const bytes = source.slice();
      bytes[card.id % pageSize] = value;
      store.setItem(key, btoa(String.fromCharCode(...bytes)));
      pending.delete(card.id);
      return true;
    } catch {
      pending.set(card.id, value);
      return false;
    }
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

  return { record, weight };
}
