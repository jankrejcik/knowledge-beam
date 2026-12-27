import { today } from "./learning.js";

export const activeLimit = 120;

// Keep a random sample even in large catalogues. A new item at the end of a
// level has the same chance as one at the beginning.
function sample(bucket, card, max) {
  bucket.count++;
  if (bucket.items.length < max) bucket.items.push(card);
  else {
    const index = Math.floor(Math.random() * bucket.count);
    if (index < max) bucket.items[index] = card;
  }
}

function lane(distance) {
  if (distance < -2) return "lower";
  if (distance <= 2) return "current";
  if (distance <= 5) return "higher";
  return "probe";
}

export function activePool(cards, review, limit, day = today()) {
  const { learning } = review;
  const buckets = {};
  for (const card of cards) {
    const plan = learning.schedule(card.skill);
    const distance = card.level - learning.level(card.track);
    const due = plan.day && (plan.due <= day || (!plan.stage && review.weight(card) > 1));
    const name = due ? "due" : plan.day ? "later" : lane(distance);
    const bucket = buckets[name] ??= { count: 0, items: [] };
    sample(bucket, card, limit);
  }
  // Reserve space for overdue skills, new challenges and older material.
  // Never require completion of an entire band before progressing.
  const pool = [];
  // Reduce the supply of new questions when reviews are piling up.
  const pressure = Math.min(1, (buckets.due?.count ?? 0) / (limit * .4));
  const fresh = 1 - .75 * pressure;
  const shares = { due: 1 - .75 * fresh, current: .45 * fresh, higher: .15 * fresh,
    lower: .1 * fresh, probe: .05 * fresh };
  function add(name, count) {
    const items = buckets[name]?.items;
    while (items?.length && count-- > 0 && pool.length < limit) pool.push(items.pop());
  }
  for (const [name, bucket] of Object.entries(buckets)) {
    const rank = card => {
      const plan = learning.schedule(card.skill);
      const distance = Math.abs(card.level - learning.level(card.track));
      const priority = name === "due" ? Math.min(60, day - plan.due) + (plan.stage ? 0 : 2) - distance * .25
        : name === "later" ? -Math.min(90, plan.due - day) : -distance;
      return priority + Math.random() * 5;
    };
    bucket.items = bucket.items.map(card => ({ card, score: rank(card) }))
      .sort((a,b) => a.score - b.score).map(item => item.card);
  }
  for (const [name, share] of Object.entries(shares)) add(name, Math.round(share * limit));
  for (const name of ["due", "current", "higher", "lower", "later", "probe"]) add(name, limit);
  return pool.map(card => ({ card, weight: review.weight(card) }));
}

const targets = { current: 0, higher: 3, lower: -4, probe: 7, due: 0 };

function targetLane() {
  const r = Math.random();
  return r < .45 ? "current" : r < .65 ? "higher" : r < .85 ? "due" : r < .95 ? "lower" : "probe";
}

export function adaptivePicker(cards, review, limit) {
  const { learning } = review;
  let pool, builtDay, remaining = 0;
  return recent => {
    const day = today();
    if (!remaining || builtDay !== day || pool.length <= Math.min(7, limit / 2)) {
      pool = activePool(cards, review, limit, day);
      builtDay = day;
      remaining = Math.min(20, Math.ceil(limit / 2));
    }
    remaining--;
    const target = targetLane();
    let best, bestScore = -Infinity;
    for (const entry of pool) {
      const { card, weight } = entry;
      const { day: last, due, stage } = learning.schedule(card.skill);
      const distance = card.level - learning.level(card.track);
      const missed = last && !stage && weight > 1;
      const ready = last && (due <= day || missed);
      const overdue = ready ? Math.min(10, day - due) : 0;
      const linked = card.concept !== card.skill && learning.schedule(card.concept).stage > 0;
      const repeat = recent.some(c => c.id === card.id);
      const similar = recent.some(c => c.en === card.en || (card.topic === "present" && c.base === card.base));
      // Log weights plus random noise implement a weighted draw without sorting.
      let score = Math.log(weight) - Math.log(-Math.log(1 - Math.max(1e-9, Math.random())));
      score -= Math.abs(distance - targets[target]) * (ready ? .32 : .65);
      if (ready) score += (target === "due" ? 9 : 1.5) + overdue * .5 + (missed ? 2 : 0);
      else if (last) score -= 3 + Math.min(5, due - day);
      // Even overdue questions can be too advanced for the learner right now.
      if (distance > 4 && target !== "probe") score -= (distance - 4) * .85;
      if (linked) score += .5;
      if (repeat) score -= 150;
      if (similar) score -= 60;
      if (card.subject && card.subject === recent.at(-1)?.subject) score -= 2;
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    }
    pool.splice(pool.indexOf(best), 1);
    return { ...best.card };
  };
}
