import { catalog } from "./lesson.js";
import { today } from "./learning.js";

export function progress(review) {
  const day = today();
  return catalog().map(({ topic, cards }) => {
    let seen = 0, attempts = 0, missed = 0;
    let mastered = 0, studying = 0, due = 0, recent = 0;
    const skills = new Set();
    const tracks = new Set();
    const mistakes = [];
    for (const card of cards) {
      tracks.add(card.track);
      if (!skills.has(card.skill)) {
        const plan = review.learning.schedule(card.skill);
        if (plan.day) {
          skills.add(card.skill);
          if (plan.stage >= 3) mastered++;
          else studying++;
          if (plan.due <= day) due++;
          if (plan.stage === 3 && day - plan.day < 7) recent++;
        }
      }
      const grades = review.grades(card);
      if (!grades.length) continue;
      if (!skills.has(card.skill)) {
        // Existing v1/v2 history has no trustworthy last review date.
        skills.add(card.skill);
        studying++;
      }
      seen++;
      attempts += grades.length;
      const errors = grades.filter(known => !known).length;
      missed += errors;
      if (errors) mistakes.push({ card, errors, count: grades.length });
    }
    mistakes.sort((a, b) => b.errors - a.errors || a.count - b.count || a.card.id - b.card.id);
    return { topic, seen, size: cards.length, attempts, missed, mistakes, tracks,
      mastered, studying, due, recent,
      last: review.lastPlayed(topic), best: review.streak(topic).best };
  });
}

export function recommend(groups, now = Date.now()) {
  const due = groups.filter(group => group.due).sort((a,b) => b.due - a.due);
  if (due.length) return { group: due[0], reason: "Čas na opakování" };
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
