import { lesson } from "./lesson.js";

const $ = id => document.getElementById(id);
const hold = $("hold");
const synth = window.speechSynthesis;
let deck = [], card, heldBy = null;
let utterance, pending;

function stopAudio() {
  clearTimeout(pending);
  utterance = null;
  synth?.cancel();
  $("status").textContent = "";
}

function sentence(text) {
  return text[0].toUpperCase() + text.slice(1).replace(/\.$/, "") + ".";
}

function play(rate = 0.9) {
  stopAudio();
  const text = sentence(card.english || card.answer) + " " + sentence(card.en);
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
  heldBy = null;
  hold.removeAttribute("data-held");
  const grammar = ["be", "have", "present"].includes($("topic").value);
  $("directionLabel").hidden = grammar;
  $("task").textContent = grammar ? "Doplňování sloves" : "Překlad";
  $("prompt").lang = "cs";
  $("prompt").textContent = "Podrž plochu dole.";
  $("example").textContent = $("translation").textContent = "";
  $("repeat").hidden = true;
  $("action").textContent = "Podrž pro otázku";
}

function begin(source) {
  if (heldBy !== null) return;
  heldBy = source;
  stopAudio();
  if (!deck.length) deck = lesson($("topic").value, $("direction").value);
  card = deck.shift();
  hold.setAttribute("data-held", "");
  $("action").textContent = "Pusť pro odpověď";
  $("repeat").hidden = true;
  $("example").textContent = $("translation").textContent = "";
  $("task").textContent = card.base ? "Doplň tvar slovesa " + card.base
    : card.reverse ? "Přelož do češtiny" : "Přelož do angličtiny";
  $("prompt").lang = card.base || card.reverse ? "en" : "cs";
  const target = card.focus || "_";
  const index = card.prompt.lastIndexOf(target);
  const mark = document.createElement("mark");
  mark.textContent = card.focus || "___";
  $("prompt").replaceChildren(card.prompt.slice(0, index), mark, card.prompt.slice(index + target.length));
}

function finish(source) {
  if (source !== heldBy) return;
  heldBy = null;
  hold.removeAttribute("data-held");
  $("task").textContent = "Řešení";
  $("prompt").lang = $("example").lang = card.reverse ? "cs" : "en";
  $("prompt").textContent = sentence(card.answer);
  $("example").textContent = sentence(card.reverse ? card.cs : card.en);
  $("translation").lang = card.reverse ? "en" : "cs";
  $("translation").textContent = card.rule || sentence(card.prompt);
  $("repeat").hidden = false;
  $("action").textContent = "Podrž pro další otázku";
  if ($("auto").checked) play();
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
$("normal").onclick = () => play();
$("slow").onclick = () => play(0.65);
$("auto").onchange = () => { if (!$("auto").checked) stopAudio(); };
synth?.getVoices();
ready();
