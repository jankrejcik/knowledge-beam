import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../public/lesson.js";
import { createReview } from "../public/review.js";
import { today } from "../public/learning.js";

const cards = catalog().flatMap(g => g.cards);
const byId = id => cards.find(c => c.id === id);
function memory() {
  const values = new Map();
  return { values, getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test("all concepts have levels and permanent skills, forms share dates but not errors", () => {
  const skills = new Map();
  for (const card of cards) {
    assert.ok(card.level >= 1 && card.level <= 30);
    assert.ok(Number.isInteger(card.concept));
    const key = [card.track, card.concept, card.answer].join("/");
    if (skills.has(card.skill)) assert.equal(skills.get(card.skill), key);
    skills.set(card.skill, key);
  }
  assert.equal(skills.size, 1072);
  assert.equal(byId(184).concept, byId(559).concept);
  assert.equal(byId(184).concept, byId(1184).concept);
  assert.equal(new Set([184,185,186,187,559,1184,1185].map(id=>byId(id).skill)).size, 7);
  const review = createReview("guest", memory());
  review.record(byId(640), "missed");
  assert.equal(review.learning.schedule(byId(649).skill).day, today());
  assert.deepEqual(review.grades(byId(649)), []);
  assert.equal(review.learning.schedule(byId(636).skill).day, 0);
});

test("calendar intervals, no credit for a retry or early repetition, missed recall resets", t => {
  let date = new Date(2026, 11, 27, 12);
  t.mock.method(Date, "now", () => date.getTime());
  const store = memory();
  const review = createReview("guest", store);
  const card = byId(184);
  const schedule = () => createReview("guest", store).learning.schedule(card.skill);
  review.record(card, "missed");
  review.record({ ...card, retry: true }, "known");
  assert.equal(schedule().stage, 0);
  assert.equal(review.learning.remaining(), 11);
  for (const days of [1,3,7,14,30,90,90]) {
    date.setDate(date.getDate() + schedule().due - today());
    review.record(card, "known");
    const plan = schedule();
    assert.equal(plan.due - today(), days);
    review.record(card, "known");
    assert.deepEqual(schedule(), plan);
    if (days > 1) {
      date.setDate(date.getDate() + 1);
      review.record(card, "known");
      assert.deepEqual(schedule(), plan);
    }
  }
  review.record(card, "missed");
  assert.equal(schedule().stage, 0);
  assert.equal(schedule().due, today()+1);
  assert.equal(createReview("other", store).learning.schedule(card.skill).day, 0);
  assert.equal(store.values.get("knowledge-beam.english.v2:guest:plan:1").length, 512);
});

test("placement, per-track learning and a change of starting point preserve existing history", () => {
  const store = memory();
  const review = createReview("guest", store);
  for (const card of cards.slice(0,12)) review.record(card, "known");
  assert.equal(review.learning.remaining(), 0);
  assert.ok(review.learning.level("be") > 7);
  const old = review.learning.level("verbs:cs");
  review.record(byId(184), "missed");
  assert.ok(review.learning.level("verbs:en") < old);
  assert.equal(review.learning.level("verbs:cs"), old);
  review.learning.setStart("bronze");
  const restored = createReview("guest", store);
  assert.equal(restored.learning.start(), "bronze");
  assert.equal(restored.learning.level("verbs:en"), 4);
  assert.deepEqual(restored.grades(byId(184)), [false]);
  assert.equal(restored.learning.schedule(184).day, today());
  assert.equal(restored.totals().known, 12);
});
