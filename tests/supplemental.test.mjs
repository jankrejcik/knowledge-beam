import { test } from "node:test";
import assert from "node:assert/strict";
import { words } from "../public/content.js";
import { catalog } from "../public/lesson.js";

const cards = new Map(catalog().flatMap(group => group.cards.map(card => [card.id, card])));

test("Cambridge source levels distinguish the new sets and preserve existing meanings", () => {
  const entries = ["nouns", "adjectives", "verbs", "phrasal"].flatMap(words)
    .filter(word => word.cefrSource === "cambridge");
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
  assert.equal(words("prepositions").length, 35);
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
  const entries = ["nouns", "adjectives", "verbs", "phrasal"].flatMap(words)
    .filter(word => word.id >= 20000 && word.id < 20500);
  assert.equal(entries.length, 50);
  assert.equal([...cards.values()].filter(card => card.id >= 20000 && card.id < 23000).length, 140);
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

test("the frequency and school supplement creates two cards for each new meaning", () => {
  const counts = { nouns: 66, verbs: 17, adjectives: 12, phrasal: 1 };
  const bands = new Map([["A1", 0], ["A2", 0], ["B1", 0], ["B2", 0]]);
  let frequencyCount = 0;
  for (const [topic, count] of Object.entries(counts)) {
    const entries = words(topic);
    const newEntries = entries.filter(word => word.id >= 23000 && word.id < 24000);
    assert.equal(newEntries.length, count);
    for (const word of newEntries) {
      const { id, english, czech, en, cs, inflected, cefr, tags } = word;
      assert.equal(id % 2, 0);
      assert.equal(entries.filter(entry => entry.english === english && entry.czech === czech).length, 1);
      const forward = cards.get(id);
      const reverse = cards.get(id + 1);
      assert.deepEqual([forward.prompt, forward.focus, forward.answer], [cs, inflected, english]);
      assert.deepEqual([reverse.prompt, reverse.focus, reverse.answer], [en, english, czech]);
      for (const card of [forward, reverse]) {
        assert.ok(card.prompt.includes(card.focus));
        assert.equal(card.concept, id);
        assert.equal(card.cefr, cefr);
        assert.equal(card.cefrSource, "estimate");
        assert.deepEqual(card.tags, tags);
      }
      assert.equal(forward.level - reverse.level, 2);
      if (topic === "verbs" || topic === "phrasal") {
        assert.ok(en.startsWith(english + " "));
        for (const card of [cards.get(id + 1000), cards.get(id + 1001)]) {
          assert.equal(card.concept, id);
          assert.equal(card.cefr, cefr);
          assert.equal(card.cefrSource, "estimate");
          assert.match(card.cs, /\.$/);
        }
      }
      if (tags.includes("ngsl")) frequencyCount++;
      bands.set(cefr, bands.get(cefr) + 1);
    }
  }
  assert.equal(frequencyCount, 64);
  assert.deepEqual([...bands.values()], [13, 36, 34, 13]);
});

test("new present sentences retain the selected meanings and whole phrasal verb", () => {
  for (const [id, en, cs] of [
    [24022, "She answers a question in class.", "Odpovídá na otázku ve třídě."],
    [24024, "The radio works without batteries.", "Rádio funguje bez baterií."],
    [24081, "The school trips depend on the weather.", "Školní výlety závisí na počasí."],
    [24086, "Mud covers the path after the storm.", "Bláto po bouřce pokrývá cestu."],
    [24092, "She zips up the jacket.", "Zapíná bundu na zip."],
    [24150, "She matches each word to a picture.", "Přiřazuje každé slovo k obrázku."],
  ]) {
    assert.equal(cards.get(id).en, en);
    assert.equal(cards.get(id).cs, cs);
  }
  assert.equal(cards.get(24092).answer, "zips up");
  assert.equal(cards.get(24093).answer, "zip up");
});

test("on Fridays describes a weekly habit in both directions and sentences", () => {
  assert.equal(cards.get(16646).prompt, "v pátky jíst mimo domov");
  assert.equal(cards.get(16647).prompt, "eat out on Fridays");
  assert.equal(cards.get(17646).cs, "V pátky jí mimo domov.");
  assert.equal(cards.get(17647).cs, "V pátky jedí mimo domov.");
});

test("the full expression be afraid of includes the verb and preposition", () => {
  assert.equal(cards.get(19060).answer, "be afraid of");
  assert.equal(cards.get(19061).focus, "be afraid of");
  assert.equal(cards.get(19061).prompt, "be afraid of the dark");
});

test("the only includes the article in the answer and focus", () => {
  assert.equal(cards.get(12534).answer, "the only");
  assert.equal(cards.get(12535).focus, "the only");
  assert.equal(cards.get(12535).answer, "jediný");
});

test("attention, supervision and warnings have distinct contexts", () => {
  for (const [id, base, third, context, cs] of [
    [16538, "pay attention", "pays attention", "in class", "dávat pozor při vyučování"],
    [16540, "keep an eye on", "keeps an eye on", "the children", "dávat pozor na děti"],
    [16606, "watch out", "watches out", "for broken glass", "dávat pozor na rozbité sklo"],
  ]) {
    assert.equal(cards.get(id).prompt, cs);
    assert.equal(cards.get(id).answer, base);
    assert.equal(cards.get(id + 1).focus, base);
    assert.equal(cards.get(id + 1000).en, `She ${third} ${context}.`);
    assert.equal(cards.get(id + 1001).en, `They ${base} ${context}.`);
  }
});

test("without is a standalone target in the phrase tea without sugar", () => {
  assert.equal(cards.get(19068).focus, "bez");
  assert.equal(cards.get(19068).answer, "without");
  assert.equal(cards.get(19069).focus, "without");
  assert.equal(cards.get(19069).answer, "bez");
});

test("the currency name euro stays lowercase inside both phrases", () => {
  assert.equal(cards.get(13930).prompt, "jedno euro");
  assert.equal(cards.get(13931).prompt, "one euro");
});

test("running out of milk carries no implication of repetition", () => {
  assert.equal(cards.get(16628).prompt, "dojde nám mléko");
  assert.equal(cards.get(16629).prompt, "run out of milk");
  assert.equal(cards.get(17628).en, "She runs out of milk.");
  assert.equal(cards.get(17629).cs, "Dochází jim mléko.");
});

test("right and correct use timing and grammatical accuracy as cues", () => {
  assert.equal(cards.get(16054).prompt, "správný čas");
  assert.equal(cards.get(16055).prompt, "the right time");
  assert.equal(cards.get(12168).prompt, "gramaticky správný");
  assert.equal(cards.get(12169).prompt, "grammatically correct");
});

test("cool describes a pleasantly low temperature", () => {
  assert.equal(cards.get(12166).prompt, "příjemně chladný večer");
  assert.equal(cards.get(12167).prompt, "a pleasantly cool evening");
  assert.equal(cards.get(432).answer, "cold");
});

test("return and take back are separately practised verbs", () => {
  assert.equal(cards.get(9572).answer, "return");
  assert.equal(cards.get(9573).prompt, "return a book");
  assert.equal(cards.get(10572).answer, "returns");
  assert.equal(cards.get(10573).answer, "return");
  assert.equal(cards.get(16640).answer, "take back");
  assert.equal(cards.get(17641).answer, "take back");
});
