import { edition } from "./edition.js";
import { focusLength, focusRound, practice } from "./lesson.js";
import { createPlayers } from "./players.js";
import { celebrationLevel } from "./review.js";
import { setupSettings, setupTopics, topicName } from "./settings.js";
import { answerSpeech, sentence } from "./speech.js";

const players = createPlayers();
const buttons = () => players.current().mode === "buttons";

const $ = id => document.getElementById(id);
$("beta").hidden = location.hostname !== edition.betaHost;
const hold = $("hold");
const synth = window.speechSynthesis;
let deck, card, press, pressedChoice;
let swipeTimer;
let playback, pending;
let paused;
const voices = () => synth?.getVoices().filter(v => v.lang.split(/[-_]/)[0].toLowerCase() === edition.language) || [];
const hintThresholdMs = 450;
const swipeDelayMs = 450;
const swipeDistance = 42;
const gestureLabel = "→ Věděl jsem    ↑ Nevěděl jsem";
const swipeLabel = () => swipeTimer ? "Zkontroluj odpověď" : gestureLabel;

function stopAudio() {
  clearTimeout(pending);
  playback = null;
  synth?.cancel();
  $("status").textContent = "";
}

function playAnswer(rate = 0.9) {
  speak(answerSpeech(card), rate);
}

function speak(text, rate = 0.9) {
  stopAudio();
  let retries = 10;
  function start() {
    const available = voices();
    const voice = available.find(v => v.voiceURI === players.current().voice)
      || available.find(v => v.lang.replace("_", "-").toLowerCase() === edition.preferredVoice.toLowerCase()) || available[0];
    if (!voice) {
      if (synth && retries-- > 0) {
        pending = setTimeout(start, 150);
        return;
      }
      $("status").textContent = edition.missingVoice + ". Zkus jiný prohlížeč.";
      return;
    }
    const audio = new SpeechSynthesisUtterance(text);
    playback = audio;
    audio.voice = voice;
    audio.lang = voice.lang;
    audio.rate = rate;
    audio.onerror = () => {
      if (playback === audio) $("status").textContent = "Přehrání se nezdařilo. Zkus to znovu.";
    };
    synth.speak(audio);
  }
  start();
}

function showHint(visible) {
  $("hint").hidden = !visible;
}

function firstTip() {
  const visible = players.current().firstTip && $("answer").hidden;
  $("firstTip").hidden = !visible;
  hold.removeAttribute("aria-describedby");
  if (!visible) return;
  $("tipAction").textContent = buttons()
    ? "Stiskni tlačítko a pusť ho. Pak vyber „Věděl jsem“ nebo „Nevěděl jsem“."
    : "Drž tlačítko. Až se objeví šipky, táhni → věděl jsem, ↑ nevěděl jsem. Pak pusť.";
  $("tipMode").textContent = buttons()
    ? "Tažení zapneš vpravo nahoře v nastavení → Ovládání."
    : "Dvě tlačítka zapneš vpravo nahoře v nastavení → Ovládání.";
  hold.setAttribute("aria-describedby", "firstTip");
}

function dismissTip() {
  if ($("firstTip").hidden) return;
  // Keep the pad under the pointer if the tip made a short display taller.
  const display = $("firstTip").parentElement;
  display.style.minHeight = display.offsetHeight + "px";
  $("firstTip").hidden = true;
  hold.removeAttribute("aria-describedby");
  players.configure({ firstTip: false });
}
$("dismissTip").onclick = () => {
  dismissTip();
  hold.focus({ preventScroll: true });
};

function resetPress(instant = false) {
  press = null;
  if (instant) {
    hold.removeAttribute("data-axis");
    hold.style.removeProperty("--drag");
    hold.classList.add("snap");
  }
  hold.removeAttribute("data-held");
  hold.removeAttribute("data-grade");
  if (instant) {
    // Commit the neutral style before enabling transitions for the next press.
    void hold.offsetWidth;
    hold.classList.remove("snap");
  }
}

function syncMode() {
  pressedChoice = null;
  showHint(false);
  const revealed = !$("answer").hidden;
  hold.hidden = buttons() && revealed;
  $("choices").hidden = !hold.hidden;
  $("action").textContent = buttons() ? "Ukázat odpověď" : revealed ? swipeLabel() : "Podrž pro odpověď";
  firstTip();
}

function nextCard(grade) {
  const next = deck.next(grade);
  if (next.done) return returnToPractice();
  card = next.value;
  if (paused) {
    $("trainingText").textContent = `Chyby · ${topicName(card.topic)} · ${++paused.turn}/${paused.length}`;
  }
  displayCard();
}

function displayCard() {
  $("firstTip").parentElement.style.removeProperty("min-height");
  clearTimeout(swipeTimer);
  swipeTimer = null;
  hold.removeAttribute("data-waiting");
  resetPress(true);
  $("controls").hidden = !card.promptSpeech;
  if (!$("stats").open && $("auto").checked && card.promptSpeech) speak(sentence(card.promptSpeech));
  else stopAudio();
  $("display").scrollTop = 0;
  $("display").removeAttribute("data-fit");
  $("task").lang = card.forms ? "en" : "cs";
  $("prompt").lang = "cs";
  $("answer").hidden = true;
  syncMode();
  $("word").lang = $("example").lang = card.reverse ? "cs" : edition.language;
  $("rule").textContent = card.rule || "";
  $("romanization").textContent = card.romanization ?? "";
  $("romanization").hidden = !card.romanization;
  const translation = card.base && !card.forms ? card.cs : "";
  $("translation").textContent = translation;
  $("translation").hidden = !translation;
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
    $("task").replaceChildren("Doplň sloveso ", verb, " v přítomném čase.");
  } else {
    $("task").textContent = card.reverse ? "Přelož do češtiny" : "Přelož do " + edition.target;
  }
  $("prompt").lang = card.base || card.reverse ? edition.language : "cs";
  if (card.reading) {
    const mark = document.createElement("mark");
    mark.textContent = card.prompt;
    $("prompt").replaceChildren(mark);
    $("word").textContent = card.answer;
    $("example").lang = edition.language;
    $("example").textContent = card.reverse ? card.en + " · " + card.reading : card.reading;
    return;
  }
  const target = card.focus || "_";
  const index = card.prompt.lastIndexOf(target);
  const mark = document.createElement("mark");
  const prompt = sentence(card.prompt);
  mark.textContent = card.focus ? prompt.slice(index, index + target.length) : "___";
  $("prompt").replaceChildren(prompt.slice(0, index), mark, prompt.slice(index + target.length));

  $("word").textContent = sentence(card.answer).slice(0, -1);
  $("example").textContent = sentence(card.reverse ? card.cs : card.en);
}

function fitAnswer() {
  const display = $("display");
  if ($("answer").hidden) return;
  display.removeAttribute("data-fit");
  for (const size of ["small", "compact"]) {
    if (display.scrollHeight <= display.clientHeight) break;
    display.dataset.fit = size;
  }
}
window.addEventListener("resize", fitAnswer);

function reveal() {
  if (!$("answer").hidden) return;
  dismissTip();
  $("answer").hidden = false;
  $("controls").hidden = false;
  if (!buttons() && typeof press.source === "number") {
    hold.setAttribute("data-waiting", "");
    swipeTimer = setTimeout(() => {
      swipeTimer = null;
      hold.removeAttribute("data-waiting");
      if (buttons() || typeof press?.source === "string") return;
      $("action").textContent = gestureLabel;
      if (!press) {
        showHint(true);
        fitAnswer();
      }
    }, swipeDelayMs);
  }
  fitAnswer();
  if ($("auto").checked && !card.reverse) playAnswer();
}

function begin(source, x, y) {
  if (press) return;
  press = { source, x, y, start: performance.now() };
  showHint(false);
  reveal();
  hold.removeAttribute("data-axis");
  hold.style.removeProperty("--drag");
  hold.setAttribute("data-held", "");
  $("action").textContent = buttons() ? "Jak to šlo?" : swipeLabel();
}

function updateSwipe(event) {
  if (swipeTimer) {
    // Discard early movement, even if the pointer stays down past the delay.
    press.x = event.clientX;
    press.y = event.clientY;
    return "";
  }
  const right = event.clientX - press.x;
  const up = press.y - event.clientY;
  if (right > Math.abs(up) * 1.2) return showSwipe("known", right);
  if (up > Math.abs(right) * 1.2) return showSwipe("missed", up);
  return showSwipe("", 0);
}

function showSwipe(axis, distance) {
  const progress = Math.min(1, distance / swipeDistance);
  const grade = progress === 1 ? axis : "";
  hold.dataset.axis = axis;
  hold.style.setProperty("--drag", progress);
  if (hold.dataset.grade !== grade) {
    hold.dataset.grade = grade;
    $("action").textContent = grade === "known" ? "✓ Věděl jsem" :
      grade === "missed" ? "↻ Nevěděl jsem" : gestureLabel;
  }
  return grade;
}

function celebrate(streak) {
  const cheer = $("cheer");
  const level = celebrationLevel(streak);
  // Keep the milestone visible even if the next correct answer comes quickly.
  if (level === 1 && Number(cheer.dataset.level) > 1 &&
      cheer.getAnimations().some(animation => animation.playState === "running")) return;
  cheer.replaceChildren();
  cheer.removeAttribute("data-level");
  if (!level) return;
  const badge = document.createElement("b");
  badge.textContent = level === 1 ? "✓" : `★ ${streak} v řadě!`;
  cheer.append(badge);
  for (let i = 0; i < [0, 6, 14, 28][level]; i++) {
    const spark = document.createElement("i");
    spark.ariaHidden = "true";
    spark.style.left = (i % 2 ? 85 : 15) + Math.random() * 18 - 9 + "%";
    spark.style.setProperty("--x", (Math.random() - .5) * 40 + "px");
    spark.style.setProperty("--y", 24 + Math.random() * level * 37 + "px");
    spark.style.animationDelay = Math.random() * .1 + "s";
    cheer.append(spark);
  }
  void cheer.offsetWidth;
  cheer.dataset.level = level;
}

function finish(grade) {
  if (grade) {
    const review = players.review();
    const saved = review.record(card, grade);
    nextCard(grade);
    celebrate(review.streak().current);
    if (!saved) $("status").textContent = "Prohlížeč neuložil hodnocení.";
    return;
  }
  if (buttons()) {
    const keyboard = typeof press.source === "string";
    resetPress(true);
    syncMode();
    if (keyboard) $("missed").focus({ preventScroll: true });
    return;
  }
  showHint(!swipeTimer && performance.now() - press.start < hintThresholdMs);
  fitAnswer();
  cancelPress();
}

function cancelPress() {
  if (!press) return;
  resetPress();
  if (buttons()) syncMode();
  else $("action").textContent = swipeLabel();
}

for (const grade of ["missed", "known"]) {
  const choice = $(grade);
  choice.onpointerdown = event => {
    if (event.isPrimary && event.button === 0) pressedChoice = choice;
  };
  choice.onpointercancel = () => { pressedChoice = null; };
  choice.onclick = event => {
    // A touch on #hold can generate a click on its replacement after pointerup.
    // Keyboard and assistive clicks have no preceding pointer press.
    const pointer = event.detail > 0 || Boolean(event.pointerType);
    if ($("choices").hidden || (pointer && pressedChoice !== choice)) return;
    finish(grade);
    if (!pointer) hold.focus({ preventScroll: true });
  };
}

hold.onpointerdown = event => {
  if (event.button !== 0 || !event.isPrimary || press) return;
  hold.setPointerCapture(event.pointerId);
  begin(event.pointerId, event.clientX, event.clientY);
};
hold.onpointermove = event => {
  if (!buttons() && press?.source === event.pointerId) updateSwipe(event);
};
hold.onpointerup = event => {
  if (press?.source === event.pointerId) finish(buttons() ? "" : updateSwipe(event));
};
hold.onpointercancel = hold.onlostpointercapture = event => {
  if (press?.source === event.pointerId) cancelPress();
};
hold.oncontextmenu = event => event.preventDefault();
hold.onkeydown = event => {
  if ([" ", "Enter"].includes(event.key)) {
    event.preventDefault();
    if (!event.repeat) begin(event.key);
  } else if (!buttons() && !press && !$("answer").hidden && ["ArrowRight", "ArrowUp"].includes(event.key)) {
    event.preventDefault();
    if (event.repeat) return;
    begin(event.key);
    showSwipe(event.key === "ArrowRight" ? "known" : "missed", swipeDistance);
  }
};
hold.onkeyup = event => {
  if (press?.source === event.key) finish(hold.dataset.grade);
};
hold.onblur = () => { if (typeof press?.source === "string") cancelPress(); };
window.addEventListener("blur", cancelPress);
window.addEventListener("pagehide", () => { cancelPress(); stopAudio(); });
function showPracticeOptions() {
  paused = null;
  $("practiceOptions").hidden = false;
  $("training").hidden = true;
}

function restart() {
  showPracticeOptions();
  $("cheer").replaceChildren();
  $("cheer").removeAttribute("data-level");
  deck = practice($("topic").value, $("direction").value, players.review(), players.current().pace !== "full");
  nextCard();
}
$("direction").onchange = () => {
  players.configure({ direction: $("direction").value });
  restart();
};
$("endTraining").onclick = returnToPractice;
function replay(rate) {
  if ($("answer").hidden) speak(sentence(card.promptSpeech), rate);
  else playAnswer(rate);
}
$("normal").onclick = () => replay(0.9);
$("slow").onclick = () => replay(0.65);
$("auto").onchange = () => {
  players.configure({ auto: $("auto").checked });
  if (!$("auto").checked) stopAudio();
};

function switchPlayer() {
  const current = players.current();
  $("auto").checked = current.auto ?? true;
  syncTopics();
  $("direction").value = current.direction ?? "mix";
  if ($("direction").selectedIndex < 0) $("direction").value = "mix";
  if (!welcome()) restart();
}

function train(topic, mistakes) {
  // Keep the original question, pending retries and direction sequence intact.
  paused ??= { deck, card };
  paused.turn = 0;
  paused.length = focusLength(mistakes.length);
  deck = focusRound(topic, mistakes);
  $("practiceOptions").hidden = true;
  $("training").hidden = false;
  nextCard();
  hold.focus({ preventScroll: true });
}

function returnToPractice() {
  if (!paused) return;
  ({ deck, card } = paused);
  showPracticeOptions();
  displayCard();
  hold.focus({ preventScroll: true });
}

const syncTopics = setupTopics(players, restart, stopAudio);
const welcome = setupSettings({ players, getCard: () => card, switchPlayer, train, syncMode, voices, stopAudio, restart,
  previewVoice: () => speak(edition.voiceSample),
});
voices();
switchPlayer();
