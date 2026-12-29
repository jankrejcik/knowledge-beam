import { test } from "node:test";
import assert from "node:assert/strict";
import { areaChoice, catalog, practice, selectedTopics, topicKey } from "../public/lesson.js";
import { activeLimit, activePool } from "../public/selection.js";
import { createReview } from "../public/review.js";
import { starts, startGroups, suggestIrregular, today } from "../public/learning.js";
import { progress, recommend } from "../public/progress.js";

const cards = catalog().flatMap(g => g.cards);
const byId = id => cards.find(c => c.id === id);

test("all starting area choices honour both the selection and translation direction", () => {
  const review = createReview("guest", memory());
  assert.equal(areaChoice(false, false, false), null);
  for (let mask = 1; mask <= 7; mask++) {
    const topic = areaChoice(mask & 1, mask & 2, mask & 4);
    const expected = [...(mask & 1 ? ["verbs","nouns","adjectives","phrasal","prepositions"] : []),
      ...(mask & 2 ? ["be","present"] : []), ...(mask & 4 ? ["irregular"] : [])];
    assert.deepEqual(selectedTopics(topic), expected);
    for (const adaptive of [true,false]) {
      const deck = practice(topic,"cs",review,adaptive);
      const drawn = Array.from({length: 36}, () => deck.next("known").value);
      assert.ok(drawn.every(c => expected.includes(c.topic) && c.reverse !== false));
      if (topic !== "all") assert.equal(new Set(drawn.map(c => c.topic)).size, expected.length);
    }
  }
});

test("all non-empty topic selections round trip and only draw checked topics", () => {
  const review = createReview("guest", memory());
  const all = catalog().map(g => g.topic);
  assert.equal(topicKey([]), null);
  for (let mask = 1; mask < 2 ** all.length; mask++) {
    const expected = all.filter((_, i) => mask & (1 << i));
    const key = topicKey([...expected].reverse());
    assert.deepEqual(selectedTopics(key), expected);
    const deck = practice(key, "mix", review);
    const draw = expected.map(() => deck.next("known").value.topic);
    assert.ok(draw.every(t => expected.includes(t)));
    if (key !== "all") assert.equal(new Set(draw).size, expected.length);
  }
});

test("3:1 applies across topics, ignoring grammar and keeping the direction of retries", () => {
  for (const adaptive of [true, false]) {
    const review = createReview("guest", memory());
    for (const key of ["all", "adjectives", "phrasal", "prepositions", "verbs,nouns,be", "random"]) {
      const deck = practice(key, "mix", review, adaptive);
      let grade, batch = [];
      for (let i=0; i<130; i++) {
        const c = deck.next(grade).value;
        grade = i % 11 === 0 ? "missed" : "known";
        if (c.base || c.retry) continue;
        batch.push(c.reverse);
        if (batch.length === 4) {
          assert.equal(batch.filter(Boolean).length, 1);
          batch = [];
        }
      }
    }
  }
});

test("every starting point is offered once, beginners opt into irregular verbs", () => {
  assert.deepEqual(startGroups.flatMap(([,ids]) => ids).sort(), Object.keys(starts).sort());
  for (const id of ["auto","basic","bronze","kids12"]) assert.equal(suggestIrregular(id), false);
  for (const id of ["daily","harder","gold","project2"]) assert.equal(suggestIrregular(id), true);
});
function seed(t) {
  let state = 910;
  t.mock.method(Math, "random", () => (state = state * 16807 % 2147483647) / 2147483647);
}
function memory() {
  const values = new Map();
  return { values, getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test("Flyers keeps both directions, including whole phrases and Czech inflections", () => {
  const added = cards.filter(c => !c.base && !c.reverse && c.id >= 3000 && c.id < 4000);
  for (const [topic, count] of Object.entries({ nouns: 262, verbs: 67, adjectives: 63 })) {
    assert.equal(added.filter(c => c.topic === topic).length, count);
  }
  for (const card of added) {
    const reverse = byId(card.id + 1);
    assert.equal(reverse.concept, card.id);
    assert.equal(reverse.level, card.level - 2);
    assert.equal(reverse.focus, card.answer);
    assert.equal(reverse.answer, card.czech);
    assert.equal(card.prompt, card.cs);
    assert.equal(reverse.prompt, card.en);
  }
  assert.equal(added.find(c => c.english === "fire station").answer, "fire station");
  assert.equal(added.find(c => c.english === "ambulance").focus, "sanitku");
});

test("Flyers inflects multiword verbs, skips modals and separates meanings of take", () => {
  const present = cards.filter(c => c.topic === "present");
  for (const modal of ["may", "might", "could", "should", "will"]) {
    assert.ok(!present.some(c => c.base === modal));
  }
  for (const answer of ["goes out", "looks after", "makes sure", "skis", "tidies"]) {
    assert.ok(present.some(c => c.answer === answer && c.en.includes(answer)), answer);
  }
  const duration = present.find(c => c.en === "The walk takes ten minutes.");
  assert.equal(byId(duration.concept).czech, "trvat");
  assert.equal(byId(1152).concept, 152);
  assert.equal(byId(625).concept, 152);
  assert.notEqual(duration.skill, byId(1152).skill);
});

test("the first ten phrasal verbs keep their targets and permanent IDs", () => {
  const entries = cards.filter(c => c.topic === "phrasal" && !c.reverse && c.id < 7000);
  const verbs = new Set(cards.filter(c => c.topic === "verbs").map(c => c.english));
  assert.equal(entries.length, 10);
  for (const { id, english, czech, en, cs, level } of entries) {
    assert.ok(id >= 6000 && id < 7000 && id % 2 === 0);
    assert.ok(english.includes(" ") && en.startsWith(english + " "));
    assert.ok(!verbs.has(english), english);
    verbs.add(english);
    const [forward, reverse, third, base] = [id, id + 1, id + 1000, id + 1001].map(byId);
    assert.deepEqual([forward.prompt, forward.focus, forward.answer], [cs, czech, english]);
    assert.deepEqual([reverse.prompt, reverse.focus, reverse.answer], [en, english, czech]);
    const group = [forward, reverse, third, base];
    assert.ok(group.every(c => c.concept === id));
    assert.deepEqual(group.map(c => c.track), ["phrasal:en", "phrasal:cs", "present", "present"]);
    assert.deepEqual(group.map(c => c.level), [level, level - 2, level + 3, level + 1]);
    assert.deepEqual(group.map(c => c.skill), [id, id + 1, id + 2001, id + 2000]);
    assert.equal(base.answer, english);
    assert.deepEqual(third.answer.split(" ").slice(1), english.split(" ").slice(1));
    assert.notEqual(third.answer, english);
    for (const card of [third, base]) {
      assert.equal(card.en, card.subject + " " + en.replace(english, card.answer) + ".");
    }
  }
  assert.equal(byId(7006).en, "The plane takes off at noon.");
  assert.equal(byId(7007).en, "The planes take off at noon.");
});

test("all concepts have levels and permanent skills, forms share dates but not errors", () => {
  const skills = new Map();
  for (const card of cards) {
    assert.ok(Number.isInteger(card.level) && card.level >= 1 && card.level <= 30);
    assert.match(card.cefr, /^(Pre A1|A1|A2|B1|B2)$/);
    assert.match(card.cefrSource, /^(cambridge|estimate)$/);
    if (card.base) assert.equal(card.cefrSource, "estimate");
    assert.ok(Number.isInteger(card.concept));
    const key = [card.track, card.concept, card.answer].join("/");
    if (skills.has(card.skill)) assert.equal(skills.get(card.skill), key);
    skills.set(card.skill, key);
  }
  assert.equal(skills.size, 8622);
  assert.equal(new Set(cards.filter(card => card.id < 16000).map(card => card.skill)).size, 7814);
  assert.equal(new Set(cards.filter(card => card.id >= 23000).map(card => card.skill)).size, 228);
  assert.equal(byId(184).concept, byId(559).concept);
  assert.equal(byId(184).concept, byId(1184).concept);
  assert.equal(new Set([184,185,186,187,559,1184,1185].map(id=>byId(id).skill)).size, 7);
  const review = createReview("guest", memory());
  review.record(byId(640), "missed");
  assert.equal(review.learning.schedule(byId(649).skill).day, today());
  assert.deepEqual(review.grades(byId(649)), []);
  assert.equal(review.learning.schedule(byId(636).skill).day, 0);
});

test("successful recall near the upper end keeps the adaptive estimate at most 30", () => {
  const card = byId(21210);
  const storage = memory();
  storage.setItem("knowledge-beam.english.v2:guest:levels",
    JSON.stringify({ start: "harder", baseline: 21, count: 0, levels: { [card.track]: 29.99 } }));
  const review = createReview("guest", storage);
  assert.equal(review.learning.level(card.track), 29.99);
  review.record(card, "known");
  assert.equal(review.learning.level(card.track), 30);
  assert.equal(createReview("guest", storage).learning.level(card.track), 30);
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

test("the active pool is bounded, placement affects selection without locking the learner", t => {
  seed(t);
  const review = createReview("guest", memory());
  const large = Array.from({length: 50000}, (_,i) => ({...cards[i % 290], id:i, skill:i}));
  const pool = activePool(large, review, activeLimit);
  assert.equal(pool.length, 120);
  assert.ok(pool.some(entry => entry.card.id > 40000));
  function average(start) {
    review.learning.setStart(start);
    const deck = practice("all", "mix", review);
    const draws = Array.from({ length: 100 }, () => deck.next("known").value);
    assert.equal(draws.filter(c => c.reverse).length, 25);
    assert.ok(draws.some(c => c.level > review.learning.level(c.track)));
    assert.ok(draws.some(c => c.level < review.learning.level(c.track)));
    return draws.reduce((sum,c) => sum + c.level, 0) / draws.length;
  }
  const values = ["basic","bronze","silver","gold","harder"].map(average);
  for (let i=1;i<values.length;i++) assert.ok(values[i] > values[i-1], String(values));
});

test("adaptive mode respects filters, retries the precise card and keeps the catalogue immutable", t => {
  seed(t);
  const review = createReview("guest", memory());
  const deck = practice("nouns", "cs", review);
  const first = deck.next().value;
  review.record(first, "missed");
  for (let i=0;i<4;i++) {
    const c = deck.next(i ? "known" : "missed").value;
    assert.equal(c.topic, "nouns");
    assert.equal(c.reverse, true);
    assert.notEqual(c.id, first.id);
  }
  const retry = deck.next("known").value;
  assert.equal(retry.id, first.id);
  assert.equal(retry.retry, true);
  assert.equal(byId(first.id).retry, undefined);
  const mixed = practice("random","mix",review);
  for(let i=0;i<10;i++) {
    const batch = Array.from({length: catalog().length}, () => mixed.next("known").value);
    assert.equal(new Set(batch.map(c=>c.topic)).size, catalog().length);
  }
});

test("good and poor results move independent skills in opposite directions", t => {
  seed(t);
  function train(grade) {
    const review = createReview("guest", memory());
    review.learning.setStart("daily");
    const deck = practice("verbs", "en", review);
    let card = deck.next().value;
    for (let i=0;i<60;i++) {
      review.record(card,grade);
      card = deck.next(grade).value;
    }
    assert.equal(review.learning.level("verbs:cs"),12);
    return review.learning.level("verbs:en");
  }
  assert.ok(train("known") > 16);
  assert.ok(train("missed") < 7);
});

test("due dates take priority, equivalent sentences count once and a quick answer cannot inflate levels", t => {
  const date = new Date(2026, 11, 27, 12);
  t.mock.method(Date, "now", () => date.getTime());
  const review = createReview("guest", memory());
  const present = () => progress(review).find(g => g.topic === "present");
  review.learning.setStart("daily");
  review.record(byId(640), "known");
  date.setDate(date.getDate()+1);
  assert.equal(recommend(progress(review)).group.topic, "present");
  review.record(byId(649), "known");
  const level = review.learning.level("present");
  date.setDate(date.getDate()+1);
  review.record(byId(640), "known");
  review.record(byId(649), "known");
  assert.equal(review.learning.level("present"),level);
  assert.equal(present().studying,1);
  assert.equal(present().seen,2);
  date.setDate(date.getDate()+2);
  review.record(byId(640), "known");
  assert.equal(present().mastered,1);
  assert.equal(present().recent,1);
  date.setDate(date.getDate()+7);
  assert.equal(present().due,1);
  assert.equal(present().recent,0);
});

test("large backlogs slow the arrival of new cards without locking the next level", t => {
  seed(t);
  const review = createReview("guest", memory());
  const verbs = cards.filter(c=>c.track==="verbs:en");
  for (const card of verbs.slice(0,100)) review.record(card,"known");
  const pool = activePool(verbs,review,60,today()+1);
  const due = pool.filter(({card})=>review.learning.schedule(card.skill).day).length;
  assert.ok(due>=45 && due<60, String(due));
});
