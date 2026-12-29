import { test } from "node:test";
import assert from "node:assert/strict";
import { celebrationLevel, createReview } from "../public/review.js";
import { catalog, focusLength, focusRound, practice, vocabulary } from "../public/lesson.js";
import { createPlayers } from "../public/players.js";
import { progress, recommend } from "../public/progress.js";

function memory() {
  const values = new Map();
  return {
    values,
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test("stats distinguish stored bytes, session retries and lifetime counters", () => {
  const store = memory();
  const review = createReview("guest", store);
  const card = { id: 261 };
  assert.equal(review.inspect(card).stored, null);
  review.record(card, "known");
  review.record(card, "missed");
  review.record({ ...card, retry: true }, "known");
  assert.deepEqual(review.session, { known: 2, missed: 1, retries: 1, fixed: 1 });
  const reload = createReview("guest", store);
  assert.equal(reload.session.known, 0);
  assert.deepEqual(reload.totals(), { known: 2, missed: 1 });
  assert.equal(createReview("other", store).totals().known, 0);
  const { key, offset, stored } = reload.inspect(card);
  assert.equal(key, "knowledge-beam.english.v2:guest:2");
  assert.equal(offset, 5);
  assert.equal(stored, 13);
  assert.deepEqual(reload.grades(card), [true, false, true]);
});

function take(topic, count, direction = "en") {
  const deck = practice(topic, direction, createReview("guest", memory()), false);
  return Array.from({ length: count }, () => deck.next("known").value);
}

test("all permanent IDs are unique, including directions", () => {
  const groups = catalog();
  const vocabularyPerDirection = groups.filter(group => vocabulary.includes(group.topic))
    .reduce((count, group) => count + group.cards.length / 2, 0);
  const grammar = groups.filter(group => !vocabulary.includes(group.topic));
  const cards = [...take("all", vocabularyPerDirection), ...take("all", vocabularyPerDirection, "cs"),
    ...grammar.flatMap(group => take(group.topic, group.cards.length))];
  const ids = cards.map(c => c.id).sort((a, b) => a - b);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.filter(id => id < 16000).length, 7919);
  assert.equal(ids.filter(id => id < 20000).length, 8351);
  assert.equal(ids.filter(id => id < 23000).length, 8491);
  assert.equal(ids.filter(id => id >= 23000).length, 228);
  assert.deepEqual(ids, groups.flatMap(group => group.cards.map(c => c.id)).sort((a,b) => a-b));
  assert.deepEqual(cards.map(c => c.id).filter(id => id < 732).sort((a,b) => a-b), Array.from({length:732}, (_,i) => i));
  const store = memory();
  const review = createReview("guest", store);
  for (const card of cards) assert.ok(review.record(card, card.id % 2 ? "known" : "missed"));
  const pages = [...store.values].filter(([key]) => /^knowledge-beam\.english\.v2:guest:\d+$/.test(key));
  assert.ok(pages.length);
  assert.ok(pages.every(([, value]) => value.length === 172));
  for (const card of cards) assert.equal(review.weight(card), card.id % 2 ? 0.5 : 2);
});

test("last seven, profile isolation, stable ID after text change and new page", () => {
  const store = memory();
  const review = createReview("guest", store);
  const card = { id: 9876, en: "new" };
  review.record(card, "missed");
  for (let i = 0; i < 7; i++) review.record(card, "known");
  assert.equal(createReview("guest", store).weight({ ...card, en: "edited" }), 2 ** -2.430016);
  assert.equal(createReview("other", store).weight(card), 1);
});

test("guest inherits v1 once, keeps original totals", () => {
  const store = memory();
  const card = take("verbs", 1)[0];
  const key = "knowledge-beam.english.v1:" + JSON.stringify(["en", card.en, card.english]);
  store.setItem(key, JSON.stringify({ known: 1, missed: 1, last: "missed" }));
  const review = createReview("guest", store);
  assert.equal(review.weight(card), 2 ** 0.4);
  assert.equal(createReview("other", store).weight(card), 1);
  review.record(card, "known");
  assert.ok(review.weight(card) < 1);
  assert.equal(store.values.get(key), JSON.stringify({ known: 1, missed: 1, last: "missed" }));
  assert.equal(review.learning.schedule(card.skill).stage, 1);
});

test("neutral phrases match both directions and retain the original v1 history", () => {
  const store = memory();
  const review = createReview("guest", store);
  const translations = catalog().flatMap(g => g.cards).filter(c => !c.base);
  const phrases = new Map([
    ["dokončit domácí úkol", "finish the homework"],
    ["uklidit pokoj", "clean the room"],
    ["najít klíče", "find the keys"],
    ["nabít telefon", "charge the phone"],
    ["zapomenout deštník", "forget the umbrella"],
  ]);
  for (const [cs, en] of phrases) {
    const cards = translations.filter(c => c.cs === cs);
    assert.equal(cards.length, 4);
    for (const card of cards) {
      assert.equal(card.en, en);
      assert.equal(card.prompt, card.reverse ? en : cs);
      assert.equal(card.promptSpeech, card.reverse ? en : null);
      const old = [card.reverse ? "cs" : "en", en.replace(" the ", " your "), card.english];
      store.setItem("knowledge-beam.english.v1:" + JSON.stringify(old), JSON.stringify({ last: "missed", missed: 1, known: 0 }));
      assert.deepEqual(review.grades(card), [false]);
    }
  }
  assert.ok(translations.some(c => c.cs === "umýt si ruce" && c.en === "wash your hands"));
});

test("shorter phrases and generated sentences retain their old v1 history", () => {
  const byId = new Map(catalog().flatMap(g => g.cards.map(c => [c.id, c])));
  const examples = [
    [19054, "en", "arrive on time for the lesson", "arrive on time"],
    [19055, "cs", "arrive on time for the lesson", "arrive on time"],
    [6015, "cs", "look up a word in a dictionary", "look up a word"],
    [7014, "grammar", "Anna looks up a word in a dictionary.", "Anna looks up a word."],
  ];
  for (const [id, category, old, current] of examples) {
    const store = memory();
    const review = createReview("guest", store);
    const card = byId.get(id);
    assert.equal(card.en, current);
    const key = "knowledge-beam.english.v1:" + JSON.stringify([category, old, card.english]);
    store.setItem(key, JSON.stringify({ known: 0, missed: 1, last: "missed" }));
    assert.deepEqual(review.grades(card), [false]);
    assert.equal(review.inspect(card).stored, null);
    assert.ok(review.record(card, "known"));
    assert.deepEqual(review.grades(card), [false, true]);
    assert.ok(store.getItem(key));
  }
});

test("blocked storage keeps session feedback", () => {
  const review = createReview("guest", { getItem() { throw Error(); } });
  assert.equal(review.record({id: 0}, "missed"), false);
  assert.equal(review.weight({id: 0}), 2);
  review.record({id: 0, topic: "verbs"}, "known");
  assert.deepEqual(review.streak(), {current: 1, best: 1});
});

test("milestones include all multiples of 50 and no extra multiples of ten", () => {
  const counts = Array.from({length: 301}, (_, i) => i);
  assert.equal(celebrationLevel(0), 0);
  assert.equal(celebrationLevel(1), 1);
  assert.equal(celebrationLevel(3), 2);
  assert.deepEqual(counts.filter(n => celebrationLevel(n) === 3), [10, 15, 20, 30, 50, 100, 150, 200, 250, 300]);
});

test("overall and topic streaks survive reload, misses, profile changes and mixed practice", () => {
  const store = memory();
  const verbs = { id: 0, topic: "verbs" };
  const nouns = { id: 2, topic: "nouns" };
  store.setItem("knowledge-beam.english.v2:guest:counts", "[30,10]");
  const review = createReview("guest", store);
  assert.deepEqual(review.streak(), { current: 0, best: 0 });
  review.record(verbs, "known");
  review.record(nouns, "known");
  review.record(verbs, "known");
  review.record(nouns, "missed");
  assert.deepEqual(review.streak(), { current: 0, best: 3 });
  const reload = createReview("guest", store);
  reload.record(verbs, "known");
  reload.record({ ...nouns, retry: true }, "known");
  assert.deepEqual(reload.streak(), { current: 2, best: 3 });
  assert.deepEqual(reload.streak("verbs"), { current: 3, best: 3 });
  reload.record(verbs, "missed");
  assert.deepEqual(reload.streak("verbs"), { current: 0, best: 3 });
  assert.deepEqual(reload.streak("nouns"), { current: 1, best: 1 });
  assert.equal(progress(reload).find(g => g.topic === "verbs").best, 3);
  review.record(verbs, "known");
  assert.deepEqual(reload.streak("verbs"), { current: 1, best: 3 });
  assert.equal(reload.streak().current, 1);
  assert.equal(createReview("other", store).streak().best, 0);
  assert.equal(createReview("other", store).streak("verbs").best, 0);
});

test("retry crosses round boundary and does not chain", () => {
  const deck = practice("be", "en", { weight: () => 1 });
  let card;
  for (let i = 0; i < 30; i++) card = deck.next("known").value;
  for (let i = 0; i < 4; i++) assert.notEqual(deck.next(i ? "known" : "missed").value.id, card.id);
  assert.equal(deck.next("known").value, card);
  for (let i = 0; i < 5; i++) assert.notEqual(deck.next("missed").value, card);
});

test("random preserves all topics and retries in the third batch", () => {
  const groups = catalog().map(group => new Set(group.cards.map(c => c.id)));
  const size = groups.length;
  const deck = practice("random", "en", { weight: () => 1 });
  const cards = Array.from({length: 3 * size}, (_,i) => deck.next(i === 1 ? "missed" : "known").value);
  for (let i = 0; i < cards.length; i += size) {
    for (const group of groups) assert.equal(cards.slice(i,i+size).filter(c => group.has(c.id)).length, 1);
  }
  assert.ok(cards.slice(2 * size).includes(cards[0]));
});

test("random prioritises missed cards within each topic", t => {
  const store = memory();
  const review = createReview("guest", store);
  const cards = take("be", 30);
  for (const card of cards) review.record(card, "known");
  review.record(cards[7], "missed");
  // Equal draws isolate the weight from the random part of the ordering.
  t.mock.method(Math, "random", () => 0.5);
  const deck = practice("random", "mix", review);
  const batch = Array.from({length: catalog().length}, () => deck.next("known").value);
  assert.ok(batch.some(card => card.id === cards[7].id));
});

test("cross-topic coverage, focus text and original have IDs", () => {
  const groups = Object.fromEntries(catalog().map(({topic,cards}) => [topic,cards]));
  for (const card of [...groups.verbs, ...groups.nouns, ...groups.adjectives, ...groups.phrasal, ...groups.prepositions]) {
    assert.ok(card.focus && card.prompt.includes(card.focus), card.prompt);
  }
  const ask = groups.verbs.find(c => c.id === 57);
  assert.equal(ask.answer, "zeptat se");
  assert.equal(ask.cs, "položit otázku");
  const present = groups.present;
  assert.equal(new Set(present.map(c => c.en)).size, present.length);
  assert.equal(present.filter(c => c.base === "have").length, 32);
  assert.equal(present.find(c => c.id === 640).en, "He has a bike.");
  for (const {base} of groups.irregular) {
    assert.ok(groups.verbs.some(c => c.english === base.toLowerCase()), base);
    assert.ok(present.some(c => c.base === base.toLowerCase()), base);
  }
});

test("nearby variants are deferred even if the weighted order clusters them", t => {
  t.mock.method(Math, "random", () => 0.5);
  const cards = take("present", 40);
  cards.forEach((card, i) => {
    assert.ok(!cards.slice(Math.max(0, i - 6), i).some(prev => prev.base === card.base));
  });
});

test("mastered have cards cannot collect at the end of the deck", t => {
  t.mock.method(Math, "random", () => 0.5);
  const deck = practice("present", "mix", { weight: card => card.base === "have" ? 0.18 : 5 });
  const { cards: present } = catalog().find(group => group.topic === "present");
  const cards = Array.from({length: present.length}, () => deck.next("known").value);
  let last = -7;
  for (const [i, card] of cards.entries()) {
    if (card.base === "have") {
      assert.ok(i - last >= 7);
      last = i;
    }
  }
});

test("rename keeps guest, player settings, counts, session and activity survive switches", () => {
  const store = memory();
  const card = take("verbs", 1)[0];
  createReview("guest", store).record(card, "missed");
  const players = createPlayers(store);
  players.namePlayer("Katka", false);
  players.configure({ voice: "English", mode: "buttons" });
  assert.equal(players.review().totals().missed, 1);
  assert.ok(players.review().lastPlayed("verbs") > 0);
  assert.ok(players.namePlayer(" katKa ", true));
  assert.ok(players.namePlayer(" ", true));
  players.namePlayer("Petr", true);
  const other = players.current().id;
  assert.equal(players.review().lastPlayed("verbs"), 0);
  assert.equal(players.review().totals().missed, 0);
  assert.equal(players.current().voice, undefined);
  players.review().record(card, "known");
  players.select("guest");
  assert.deepEqual(players.review().grades(card), [false]);
  const reload = createPlayers(store);
  assert.equal(reload.current().name, "Katka");
  assert.equal(reload.current().mode, "buttons");
  reload.select(other);
  assert.deepEqual(reload.review().grades(card), [true]);
  players.select(other);
  assert.equal(players.review().session.known, 1);
});

test("recommendation prefers untouched, stale and then most error-prone topics", () => {
  const now = 1000000000;
  const first = { seen: 1, attempts: 2, missed: 1, last: now };
  const second = { seen: 0, attempts: 0, missed: 0, last: 0 };
  const groups = [first, second];
  assert.equal(recommend(groups, now).group, second);
  Object.assign(second, { seen: 1, attempts: 1, last: 1 });
  assert.equal(recommend(groups, now).group, second);
  second.last = now - 1;
  assert.equal(recommend(groups, now).group, first);
  first.missed = 0;
  assert.equal(recommend(groups, now).group, second);
});

test("focus starts with the worst direction and spaces a single target in a short round", () => {
  const review = createReview("guest", memory());
  const cards = take("verbs", 2, "cs");
  review.record(cards[1], "missed");
  review.record(cards[1], "missed");
  review.record(cards[0], "known");
  const verbs = progress(review).find(group => group.topic === "verbs");
  assert.deepEqual([verbs.seen, verbs.missed, verbs.attempts], [2, 2, 3]);
  const deck = focusRound("verbs", verbs.mistakes);
  assert.equal(focusLength(0), 0);
  assert.equal(focusLength(verbs.mistakes.length), 6);
  const batch = Array.from({length: focusLength(verbs.mistakes.length)}, () => deck.next("known").value);
  assert.ok(batch.every(c => c.focused && c.topic === "verbs"));
  assert.deepEqual(batch.flatMap((c,i) => c.id === cards[1].id ? [i] : []), [0,4]);
  assert.equal(deck.next("known").done, true);
  review.record(cards[0], "missed");
  const ranked = progress(review).find(g => g.topic === "verbs").mistakes;
  assert.deepEqual(ranked.map(m => m.errors), [2,1]);
  const opposite = catalog().find(group => group.topic === "verbs").cards.find(card => card.id === cards[1].id - 1);
  const paired = [...focusRound("verbs", [{ card: cards[1] }, { card: opposite }])];
  assert.equal(paired.findIndex(card => card.id === opposite.id), 4);
});

test("focus grows for larger backlogs and reaches each of the top thirty mistakes", () => {
  const verbs = catalog().find(group => group.topic === "verbs").cards;
  const mistakes = verbs.slice(0, 40).map(card => ({ card }));
  const batch = [...focusRound("verbs", mistakes)];
  assert.equal(batch.length, 39);
  assert.equal(batch.length, focusLength(mistakes.length));
  const ids = new Set(batch.map(card => card.id));
  for (const { card } of mistakes.slice(0, 30)) assert.ok(ids.has(card.id));
});
