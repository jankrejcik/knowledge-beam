import { catalog } from "./lesson.js";

export function progress(review) {
  return catalog().map(({ topic, cards }) => {
    let seen = 0, attempts = 0, missed = 0;
    const mistakes = [];
    for (const card of cards) {
      const grades = review.grades(card);
      if (!grades.length) continue;
      seen++;
      attempts += grades.length;
      const errors = grades.filter(known => !known).length;
      missed += errors;
      if (errors) mistakes.push({ card, errors, count: grades.length });
    }
    mistakes.sort((a, b) => b.errors - a.errors || a.count - b.count || a.card.id - b.card.id);
    return { topic, seen, size: cards.length, attempts, missed, mistakes,
      last: review.lastPlayed(topic), best: review.streak(topic).best };
  });
}

export function recommend(groups, now = Date.now()) {
  const fresh = groups.filter(group => !group.seen);
  if (fresh.length) return { group: fresh[Math.floor(Math.random() * fresh.length)], reason: "Nové téma" };
  const oldest = groups.reduce((a, b) => a.last <= b.last ? a : b);
  const days = Math.floor((now - oldest.last) / 86400000);
  if (!oldest.last || days >= 7) {
    return { group: oldest, reason: oldest.last ? "Po delší pauze" : "Bez záznamu o datu" };
  }
  const hardest = groups.reduce((a, b) => a.missed / a.attempts >= b.missed / b.attempts ? a : b);
  if (hardest.missed) return { group: hardest, reason: "Nejvyšší chybovost" };
  return { group: oldest, reason: "Nejdéle bez procvičení" };
}
