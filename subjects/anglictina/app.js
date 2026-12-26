import { lesson } from "./lesson.js";

const $ = id => document.getElementById(id);
const hold = $("hold");
const synth = window.speechSynthesis;
let deck = [], card, press;
let utterance, pending;
const hintThresholdMs = 450;
const swipeDistance = 42;
const gestureLabel = "→ Věděl jsem    ↑ Nevěděl jsem";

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

function showHint(visible) {
  $("hint").hidden = !visible;
  $("help").setAttribute("aria-expanded", String(visible));
}

function resetPress() {
  press = null;
  hold.removeAttribute("data-held");
  hold.removeAttribute("data-grade");
}

function nextCard() {
  resetPress();
  showHint(false);
  if (!deck.length) deck = lesson($("topic").value, $("direction").value);
  card = deck.shift();
  $("action").textContent = "Podrž pro odpověď";
  $("controls").hidden = !card.promptSpeech;
  $("help").hidden = true;
  if ($("auto").checked && card.promptSpeech) speak(sentence(card.promptSpeech));
  else stopAudio();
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

function reveal() {
  if (!$("answer").hidden) return;
  $("answer").hidden = false;
  $("controls").hidden = false;
  $("help").hidden = false;
  if ($("auto").checked && !card.reverse) playAnswer();
}

function begin(source, x, y) {
  if (press) return;
  press = { source, x, y, start: performance.now() };
  showHint(false);
  reveal();
  hold.setAttribute("data-held", "");
  $("action").textContent = gestureLabel;
}

function direction(event) {
  const right = event.clientX - press.x;
  const up = press.y - event.clientY;
  if (right >= swipeDistance && right > Math.abs(up) * 1.2) return "known";
  if (up >= swipeDistance && up > Math.abs(right) * 1.2) return "missed";
  return null;
}

function record(grade) {
  const category = card.forms ? "irregular" : card.base ? "grammar" : card.reverse ? "cs" : "en";
  const key = "knowledge-beam.english.v1:" + JSON.stringify([category, card.en || card.base, card.english]);
  try {
    const stats = JSON.parse(localStorage.getItem(key)) || { known: 0, missed: 0 };
    stats[grade]++;
    stats.last = grade;
    stats.updated = Date.now();
    localStorage.setItem(key, JSON.stringify(stats));
    return true;
  } catch {
    return false;
  }
}

function finish(grade) {
  if (grade) {
    const saved = record(grade);
    nextCard();
    if (!saved) $("status").textContent = "Prohlížeč neuložil hodnocení.";
    return;
  }
  showHint(performance.now() - press.start < hintThresholdMs);
  cancelPress();
}

function cancelPress() {
  if (!press) return;
  resetPress();
  $("action").textContent = gestureLabel;
}

hold.onpointerdown = event => {
  if (event.button !== 0 || !event.isPrimary || press) return;
  hold.setPointerCapture(event.pointerId);
  begin(event.pointerId, event.clientX, event.clientY);
};
hold.onpointermove = event => {
  if (press?.source !== event.pointerId) return;
  const grade = direction(event);
  hold.dataset.grade = grade || "";
  $("action").textContent = grade === "known" ? "✓ Věděl jsem" :
    grade === "missed" ? "↻ Nevěděl jsem" : gestureLabel;
};
hold.onpointerup = event => {
  if (press?.source === event.pointerId) finish(direction(event));
};
hold.onpointercancel = hold.onlostpointercapture = event => {
  if (press?.source === event.pointerId) cancelPress();
};
hold.oncontextmenu = event => event.preventDefault();
hold.onkeydown = event => {
  if ([" ", "Enter"].includes(event.key)) {
    event.preventDefault();
    if (!event.repeat) begin(event.key);
  } else if (!press && !$("answer").hidden && ["ArrowRight", "ArrowUp"].includes(event.key)) {
    event.preventDefault();
    if (event.repeat) return;
    begin(event.key);
    hold.dataset.grade = event.key === "ArrowRight" ? "known" : "missed";
  }
};
hold.onkeyup = event => {
  if (press?.source === event.key) finish(hold.dataset.grade);
};
hold.onblur = () => { if (typeof press?.source === "string") cancelPress(); };
window.addEventListener("blur", cancelPress);
window.addEventListener("pagehide", () => { cancelPress(); stopAudio(); });
function restart() {
  deck = [];
  $("directionLabel").hidden = ["be", "have", "present", "irregular"].includes($("topic").value);
  nextCard();
}
$("topic").onchange = $("direction").onchange = restart;
function replay(rate) {
  if ($("answer").hidden) speak(sentence(card.promptSpeech), rate);
  else playAnswer(rate);
}
$("normal").onclick = () => replay(0.9);
$("slow").onclick = () => replay(0.65);
$("help").onclick = () => showHint($("hint").hidden);
$("auto").onchange = () => { if (!$("auto").checked) stopAudio(); };
synth?.getVoices();
restart();
