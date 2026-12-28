import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../public/lesson.js";
import { preliminary } from "../public/preliminary.js";

const cards = new Map(catalog().flatMap(g => g.cards.map(c => [c.id, c])));

test("Preliminary adds distinct meanings and unambiguous prompts in both directions", () => {
  const meanings = new Set();
  const prompts = new Set();
  for (const card of [...cards.values()].sort((a, b) => a.id - b.id)) {
    const prompt = [card.topic, card.prompt].join("|");
    if (card.id >= 9000) assert.ok(!prompts.has(prompt), prompt);
    prompts.add(prompt);
    if (card.base) continue;
    const group = card.topic === "phrasal" ? "verbs" : card.topic;
    const meaning = [group, card.english, card.czech, card.reverse].join("|");
    if (card.id >= 9000) assert.ok(!meanings.has(meaning), meaning);
    meanings.add(meaning);
  }
  const bounds = {
    nouns: [1474, 13000, 16000], adjectives: [462, 12000, 13000],
    verbs: [398, 9000, 9800], phrasal: [86, 9800, 10000],
  };
  for (const [topic, [count, from, to]] of Object.entries(bounds)) {
    assert.equal(preliminary[topic].length, count);
    for (const [id, level, english, czech, en, cs, focus = czech] of preliminary[topic]) {
      assert.ok(id >= from && id < to && id % 2 === 0, String(id));
      for (const [offset, prompt, target, answer, direction, difficulty] of [
        [0, cs, focus, english, "en", level + 1], [1, en, english, czech, "cs", level - 1],
      ]) {
        const c = cards.get(id + offset);
        assert.deepEqual([c.topic, c.prompt, c.focus, c.answer], [topic, prompt, target, answer]);
        assert.deepEqual([c.concept, c.skill, c.track, c.level], [id, c.id, topic + ":" + direction, difficulty]);
        const start = prompt.lastIndexOf(target);
        assert.ok(start >= 0 && target.length > 0, prompt);
        assert.doesNotMatch((prompt[start - 1] ?? "") + (prompt[start + target.length] ?? ""), /\p{L}/u, prompt);
      }
    }
  }
});

test("Preliminary keeps the meaning and both review dates for every conjugated verb", () => {
  const translationOnly = ["afford", "can", "must", "ought", "shall", "used to", "would"];
  for (const [id, level, base, , en] of [...preliminary.verbs, ...preliminary.phrasal]) {
    const third = cards.get(id + 1000), other = cards.get(id + 1001);
    if (translationOnly.includes(base)) {
      assert.equal(third, undefined);
      assert.equal(other, undefined);
      continue;
    }
    assert.ok(en.startsWith(base + " "), en);
    assert.notEqual(third.answer, other.answer);
    assert.deepEqual(third.answer.split(" ").slice(1), base.split(" ").slice(1));
    assert.equal(other.answer, base.replace(/^be\b/, "are"));
    for (const c of [third, other]) {
      assert.deepEqual([c.concept, c.base, c.track], [id, base, "present"]);
      assert.equal(c.en, c.subject + " " + en.replace(base, c.answer) + ".");
    }
    assert.deepEqual([third.level, other.level], [level + 4, level + 2]);
    assert.deepEqual([third.skill, other.skill], [id + 2001, id + 2000]);
  }
});

test("Preliminary handles be, have, weather, spelling and multiple meanings of take off", () => {
  for (const [id, en, cs] of [
    [10322, "Dad has to hurry.", "Táta musí spěchat."],
    [10409, "The chairs are made of wood.", "Židle jsou ze dřeva."],
    [10515, "It doesn't rain in autumn.", "Na podzim neprší."],
    [10618, "It snows in winter.", "V zimě sněží."],
    [10714, "Dad videos a match.", "Táta natáčí na video zápas."],
    [10800, "The film is based on a true story.", "Film je založený na skutečném příběhu."],
    [10938, "He takes off a coat.", "On si svléká kabát."],
  ]) {
    assert.deepEqual([cards.get(id).en, cards.get(id).cs], [en, cs]);
  }
  assert.equal(cards.get(7006).en, "The plane takes off at noon.");
  assert.match(cards.get(10409).rule, /^I → am made of .*you \/ we \/ they → are made of$/);
  assert.notEqual(cards.get(7006).skill, cards.get(10938).skill);
  assert.equal(cards.get(10944).answer, "tries on");
});
