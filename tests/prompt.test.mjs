import assert from "node:assert/strict";
import test from "node:test";
import { catalog } from "../public/lesson.js";
import { answerSpeech } from "../public/speech.js";
import { translations } from "../public/translations.js";

const cards = catalog().flatMap(group => group.cards);
const byId = id => cards.find(card => card.id === id);

test("each present-tense prompt has a complete Czech sentence", () => {
  const grammar = cards.filter(c => c.topic === "be" || c.topic === "present");
  assert.equal(grammar.length, translations.size);
  for (const card of grammar) {
    assert.match(card.cs, /^\p{Lu}[^_]+\.$/u, card.en);
    assert.notEqual(card.cs, card.en);
  }
  assert.equal(byId(893).cs, "Jsme v autobuse.");
  assert.equal(byId(640).cs, "On má kolo.");
  assert.equal(byId(723).cs, "Moje sestra má ráda hudbu.");
  assert.equal(byId(4718).cs, "Anna vypíná televizi.");
  assert.equal(byId(7006).cs, "Letadlo vzlétá v poledne.");
});

test("speech separates pronouns from be without changing the displayed sentence", () => {
  assert.deepEqual(answerSpeech(byId(540)), ["Are. We", "are almost there."]);
  assert.deepEqual(answerSpeech(byId(893)), ["Are. We", "are on the bus."]);
  assert.equal(byId(893).en, "We are on the bus.");
  assert.deepEqual(answerSpeech(byId(1732)), ["Is. He", "is on time."]);
  assert.equal(answerSpeech(byId(535)), "Are. The engines are ready.");
  assert.equal(answerSpeech(byId(638)), "Have. We have a bike.");
  assert.equal(answerSpeech(byId(6000)), "Get up. Get up at seven.");
  assert.equal(answerSpeech(byId(6001)), answerSpeech(byId(6000)));
});

test("irregular verbs use short pauses and preserve alternative forms and pronunciation", () => {
  assert.equal(answerSpeech(byId(581)), "Go, Went, Gone.");
  assert.equal(answerSpeech(byId(549)), "Be, Was, Were, Been.");
  assert.equal(answerSpeech(byId(603)), "Reed, red, red.");
  assert.deepEqual(byId(603).forms, ["Read", "Read", "Read"]);
});
