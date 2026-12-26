import { test } from "node:test";
import assert from "node:assert/strict";
import { createReview } from "./review.js";
import { practice } from "./lesson.js";

function memory() {
  const values = new Map();
  return {
    values,
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

function take(topic, count, direction = "en") {
  const deck = practice(topic, direction, createReview("guest", memory()));
  return Array.from({ length: count }, () => deck.next("known").value);
}

test("all permanent IDs are unique, including directions", () => {
  const cards = [...take("all", 267), ...take("all", 267, "cs"), ...take("be", 15),
    ...take("have", 32), ...take("present", 64), ...take("irregular", 87)];
  assert.deepEqual(cards.map(c => c.id).sort((a,b) => a-b), Array.from({length:732}, (_,i) => i));
  const store = memory();
  const review = createReview("guest", store);
  for (const card of cards) assert.ok(review.record(card, card.id % 2 ? "known" : "missed"));
  assert.equal(store.values.size, 6);
  assert.equal([...store.values.values()].join("").length, 1032);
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
  assert.equal(store.values.size, 2);
});

test("blocked storage keeps session feedback", () => {
  const review = createReview("guest", { getItem() { throw Error(); } });
  assert.equal(review.record({id: 0}, "missed"), false);
  assert.equal(review.weight({id: 0}), 2);
});

test("retry crosses round boundary and does not chain", () => {
  const deck = practice("be", "en", { weight: () => 1 });
  let card;
  for (let i = 0; i < 15; i++) card = deck.next("known").value;
  for (let i = 0; i < 4; i++) assert.notEqual(deck.next(i ? "known" : "missed").value.id, card.id);
  assert.equal(deck.next("known").value, card);
  for (let i = 0; i < 5; i++) assert.notEqual(deck.next("missed").value, card);
});

test("random preserves seven topics and retries in the third batch", () => {
  const groups = ["verbs", "nouns", "adjectives", "be", "have", "present", "irregular"]
    .map((name, i) => new Set(take(name, [81,141,45,15,32,64,87][i]).map(c => c.id)));
  const deck = practice("random", "en", { weight: () => 1 });
  const cards = Array.from({length: 21}, (_,i) => deck.next(i === 1 ? "missed" : "known").value);
  for (let i = 0; i < 21; i += 7) {
    for (const group of groups) assert.equal(cards.slice(i,i+7).filter(c => group.has(c.id)).length, 1);
  }
  assert.ok(cards.slice(14).includes(cards[0]));
});

test("random prioritises missed cards within each topic", t => {
  const store = memory();
  const review = createReview("guest", store);
  const cards = take("be", 15);
  for (const card of cards) review.record(card, "known");
  review.record(cards[7], "missed");
  // Equal draws isolate the weight from the random part of the ordering.
  t.mock.method(Math, "random", () => 0.5);
  const deck = practice("random", "mix", review);
  const batch = Array.from({length: 7}, () => deck.next("known").value);
  assert.ok(batch.some(card => card.id === cards[7].id));
});
