import { vocabulary, questions } from "../../games/anglictina/questions.js";

const patterns = [
  ["have", "has", "a bike"], ["have", "has", "time"],
  ["have", "has", "a question"], ["have", "has", "a dog"],
  ["play", "plays", "tennis"], ["read", "reads", "every day"],
  ["watch", "watches", "TV"], ["study", "studies", "English"],
  ["go", "goes", "to school"], ["do", "does", "the dishes"],
  ["like", "likes", "music"], ["wash", "washes", "the car"],
];

function grammar(topic) {
  if (topic === "be") {
    return questions("be").map(({ prompt, answer }) => ({
      prompt, answer, base: "be", en: prompt.replace("_", answer),
      rule: "I am · he / she / it is · you / we / they are",
    }));
  }
  const cards = [];
  for (const [base, third, rest] of patterns) {
    if ((topic === "have") !== (base === "have")) continue;
    for (const subject of ["I", "You", "We", "They", "He", "She", "Tom", "My sister"]) {
      const single = ["He", "She", "Tom", "My sister"].includes(subject);
      const answer = single ? third : base;
      const prompt = subject + " _ " + rest + ".";
      cards.push({ prompt, answer, base, en: prompt.replace("_", answer),
        rule: `He / she / it → ${third} · I / you / we / they → ${base}` });
    }
  }
  return cards;
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function lesson(topic, direction) {
  if (["be", "have", "present"].includes(topic)) return shuffle(grammar(topic));
  const topics = topic === "all" ? ["verbs", "nouns", "adjectives"] : [topic];
  const entries = shuffle(topics.flatMap(vocabulary));
  let directions = [];
  return entries.map(entry => {
    if (!directions.length) directions = shuffle(["en", "en", "en", "cs", "cs"]);
    const reverse = (direction === "mix" ? directions.pop() : direction) === "cs";
    return { ...entry, reverse, prompt: reverse ? entry.en : entry.cs,
      focus: reverse ? entry.english : entry.inflected,
      answer: reverse ? entry.czech : entry.english };
  });
}

function normalize(text) {
  return text.toLowerCase().replace(/[.,!?]/g, "").trim().replace(/\s+/g, " ");
}

export function matches(card, value) {
  const accepted = [card.answer, card.reverse ? card.cs : card.en];
  if (card.reverse) accepted.push(card.inflected);
  if (card.base === "be") {
    accepted.push(card.en.replace(/^I am /, "I'm ").replace(/^(He|She|It) is /, "$1's ")
      .replace(/^(We|You|They) are /, "$1're "));
  }
  return accepted.some(text => normalize(text) === normalize(value));
}
