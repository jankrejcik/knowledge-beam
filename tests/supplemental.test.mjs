import { test } from "node:test";
import assert from "node:assert/strict";
import { words } from "../public/content.js";
import { catalog } from "../public/lesson.js";

const cards = new Map(catalog().flatMap(group => group.cards.map(card => [card.id, card])));

test("Cambridge source levels distinguish the new sets and preserve existing meanings", () => {
  const entries = ["nouns", "adjectives", "verbs", "phrasal"].flatMap(words);
  assert.equal(entries.filter(word => word.cefr === "Pre A1").length, 33);
  assert.equal(entries.filter(word => word.cefr === "A1").length, 43);
  assert.equal(cards.get(12082).cefr, "B1");
  assert.equal(cards.get(12082).cefrSource, "cambridge");
  assert.equal(cards.get(3640).cefr, "A2");
  assert.equal(cards.get(184).cefr, "A1");
  assert.equal(cards.get(184).cefrSource, "estimate");
  assert.equal(cards.get(16074).answer, "catch");
  assert.equal(cards.get(16075).answer, "chytit");
  assert.equal(cards.get(17074).answer, "catches");
  assert.equal(cards.get(17074).cefr, "Pre A1");
  assert.equal(cards.get(17074).cefrSource, "estimate");
});

test("fixed expressions and practical phrasal verbs keep their whole targets", () => {
  for (const id of [16066, 16068, 16072]) {
    assert.ok(cards.get(id));
    assert.ok(!cards.has(id + 1000));
  }
  assert.equal(cards.get(17200).en, "She is called Sam.");
  assert.equal(cards.get(17201).en, "You are called Sam.");
  assert.equal(cards.get(16628).focus, "dojde");
  assert.equal(cards.get(16629).focus, "run out of");
  assert.equal(cards.get(17628).answer, "runs out of");
  assert.deepEqual(cards.get(17628).tags, ["food", "everyday"]);
});

test("preposition cards ask for the full expression in either direction", () => {
  assert.equal(words("prepositions").length, 34);
  for (const [id, english, czech] of [
    [19000, "on the bus", "v autobuse"],
    [19002, "in the car", "v autě"],
    [19008, "at the beach", "na pláži"],
  ]) {
    const forward = cards.get(id);
    const backward = cards.get(id + 1);
    assert.equal(forward.answer, english);
    assert.equal(forward.focus, czech);
    assert.equal(backward.answer, czech);
    assert.equal(backward.focus, english);
    assert.ok(forward.prompt.includes(czech));
    assert.ok(backward.prompt.includes(english));
    assert.deepEqual(forward.tags, ["travel"]);
    assert.equal(forward.cefr, "A1");
    assert.equal(forward.cefrSource, "estimate");
    assert.equal(forward.concept, backward.concept);
    assert.notEqual(forward.skill, backward.skill);
  }
  assert.equal(cards.get(19054).prompt, "přijít včas");
  assert.equal(cards.get(19055).prompt, "arrive on time");
});

test("the B2 supplement covers both directions and the generated sentences", () => {
  const entries = ["nouns", "adjectives", "verbs", "phrasal"].flatMap(words).filter(word => word.id >= 20000);
  assert.equal(entries.length, 50);
  assert.equal([...cards.values()].filter(card => card.id >= 20000).length, 140);
  for (const word of entries) {
    const [forward, backward] = [cards.get(word.id), cards.get(word.id + 1)];
    assert.equal(word.cefr, "B2");
    assert.equal(forward.answer, word.english);
    assert.equal(backward.answer, word.czech);
    for (const card of [forward, backward]) {
      assert.equal(card.cefr, word.cefr);
      assert.equal(card.cefrSource, "estimate");
    }
  }
  assert.equal(cards.get(21210).level, 28);
  assert.equal(cards.get(21210).answer, "reimburses");
  assert.equal(cards.get(21210).cefr, "B2");
  assert.equal(cards.get(21210).cefrSource, "estimate");
});
