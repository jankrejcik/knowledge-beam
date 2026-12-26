import { lesson } from "./lesson.js";

const $ = id => document.getElementById(id);
const hold = $("hold");
const synth = window.speechSynthesis;
let deck = [], card, heldBy = null;
let utterance, pending;
const minHoldMs = 450;
let startedAt;

function stopAudio() {
  clearTimeout(pending);
  utterance = null;
  synth?.cancel();
  $("status").textContent = "";
}

function sentence(text) {
  return text[0].toUpperCase() + text.slice(1).replace(/\.$/, "") + ".";
}

function playAnswer(rate = 0.9) {
  speak(card.speech || sentence(card.english || card.answer) + " " + sentence(card.en), rate);
}

function speak(text, rate = 0.9) {
  stopAudio();
  let retries = 10;
  function start() {
    const voices = synth?.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang)) || [];
    const voice = voices.find(v => /^en[-_]GB$/i.test(v.lang)) || voices[0];
    if (!voice) {
      if (synth && retries-- > 0) {
        pending = setTimeout(start, 150);
        return;
      }
      $("status").textContent = "Prohlížeč nenabízí anglický hlas. Zkus jiný prohlížeč.";
      return;
    }
    const audio = new SpeechSynthesisUtterance(text);
    utterance = audio;
    audio.voice = voice;
    audio.lang = voice.lang;
    audio.rate = rate;
    audio.onerror = () => {
      if (utterance === audio) $("status").textContent = "Přehrání se nezdařilo. Zkus to znovu.";
    };
    synth.speak(audio);
  }
  start();
}

function ready() {
  stopAudio();
  $("hint").hidden = true;
  heldBy = null;
  hold.removeAttribute("data-held");
  const topic = $("topic").value;
  const grammar = ["be", "have", "present"].includes(topic);
  $("directionLabel").hidden = grammar || topic === "irregular";
  $("task").lang = topic === "irregular" ? "en" : "cs";
  $("task").textContent = topic === "irregular" ? "Past & Present Perfect"
    : topic === "random" ? "Náhodně · vše" : grammar ? "Doplňování sloves" : "Překlad";
  $("prompt").lang = "cs";
  $("prompt").textContent = "Podrž plochu dole.";
  $("answer").hidden = true;
  $("action").textContent = "Podrž pro otázku";
}

function begin(source) {
  if (heldBy !== null) return;
  startedAt = performance.now();
  $("hint").hidden = true;
  heldBy = source;
  if (!deck.length) deck = lesson($("topic").value, $("direction").value);
  card = deck.shift();
  if ($("auto").checked && card.promptSpeech) speak(sentence(card.promptSpeech));
  else stopAudio();
  hold.setAttribute("data-held", "");
  $("action").textContent = "Pusť pro odpověď";
  $("display").scrollTop = 0;
  $("task").lang = card.forms ? "en" : "cs";
  $("prompt").lang = "cs";
  $("answer").hidden = true;
  $("word").lang = $("example").lang = card.reverse ? "cs" : "en";
  $("rule").textContent = card.rule || "";
  if (card.forms) {
    $("task").textContent = "Past & Present Perfect";
    const verb = document.createElement("mark");
    verb.lang = "en";
    verb.textContent = card.base;
    const meaning = document.createElement("small");
    meaning.textContent = card.cs;
    $("prompt").replaceChildren(verb, meaning);
    $("word").replaceChildren();
    for (const form of card.forms) {
      const item = document.createElement("em");
      item.textContent = form;
      if ($("word").childElementCount) $("word").append(" - ");
      $("word").append(item);
    }
    $("example").textContent = "";
    return;
  }
  if (card.base) {
    const verb = document.createElement("strong");
    verb.lang = "en";
    verb.textContent = card.base;
    $("task").replaceChildren("Doplň tvar slovesa ", verb);
  } else {
    $("task").textContent = card.reverse ? "Přelož do češtiny" : "Přelož do angličtiny";
  }
  $("prompt").lang = card.base || card.reverse ? "en" : "cs";
  const target = card.focus || "_";
  const index = card.prompt.lastIndexOf(target);
  const mark = document.createElement("mark");
  const prompt = sentence(card.prompt);
  mark.textContent = card.focus ? prompt.slice(index, index + target.length) : "___";
  $("prompt").replaceChildren(prompt.slice(0, index), mark, prompt.slice(index + target.length));

  $("word").textContent = sentence(card.answer).slice(0, -1);
  $("example").textContent = sentence(card.reverse ? card.cs : card.en);
}

function finish(source) {
  if (source !== heldBy) return;
  if (performance.now() - startedAt < minHoldMs) {
    interrupt();
    $("hint").hidden = false;
    return;
  }
  heldBy = null;
  hold.removeAttribute("data-held");
  $("answer").hidden = false;
  $("action").textContent = "Podrž pro další otázku";
  // The English prompt can still be playing when the Czech answer appears.
  if ($("auto").checked && !card.reverse) playAnswer();
}

function interrupt() {
  if (heldBy === null) return;
  deck.unshift(card);
  ready();
}

hold.onpointerdown = event => {
  if (event.button !== 0 || !event.isPrimary || heldBy !== null) return;
  hold.setPointerCapture(event.pointerId);
  begin(event.pointerId);
};
hold.onpointerup = event => finish(event.pointerId);
hold.onpointercancel = hold.onlostpointercapture = event => {
  if (heldBy === event.pointerId) interrupt();
};
hold.oncontextmenu = event => event.preventDefault();
hold.onkeydown = event => {
  if (![" ", "Enter"].includes(event.key)) return;
  event.preventDefault();
  if (!event.repeat) begin(event.key);
};
hold.onkeyup = event => finish(event.key);
hold.onblur = () => { if (typeof heldBy === "string") interrupt(); };
window.addEventListener("blur", interrupt);
window.addEventListener("pagehide", () => { interrupt(); stopAudio(); });
$("topic").onchange = $("direction").onchange = () => { deck = []; ready(); };
$("normal").onclick = () => playAnswer();
$("slow").onclick = () => playAnswer(0.65);
$("auto").onchange = () => { if (!$("auto").checked) stopAudio(); };
synth?.getVoices();
ready();
