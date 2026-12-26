import { catalog, practice } from "./lesson.js";
import { createReview } from "./review.js";

const review = createReview();

const $ = id => document.getElementById(id);
const hold = $("hold");
const synth = window.speechSynthesis;
let deck, card, press;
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
}

function resetPress() {
  press = null;
  hold.removeAttribute("data-held");
  hold.removeAttribute("data-grade");
}

function nextCard(grade) {
  resetPress();
  showHint(false);
  card = deck.next(grade).value;
  $("action").textContent = "Podrž pro odpověď";
  $("controls").hidden = !card.promptSpeech;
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
  $("action").textContent = gestureLabel;
}

function updateSwipe(event) {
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

function finish(grade) {
  if (grade) {
    const saved = review.record(card, grade);
    nextCard(grade);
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
  if (press?.source === event.pointerId) updateSwipe(event);
};
hold.onpointerup = event => {
  if (press?.source === event.pointerId) finish(updateSwipe(event));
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
    showSwipe(event.key === "ArrowRight" ? "known" : "missed", swipeDistance);
  }
};
hold.onkeyup = event => {
  if (press?.source === event.key) finish(hold.dataset.grade);
};
hold.onblur = () => { if (typeof press?.source === "string") cancelPress(); };
window.addEventListener("blur", cancelPress);
window.addEventListener("pagehide", () => { cancelPress(); stopAudio(); });
function restart() {
  deck = practice($("topic").value, $("direction").value, review);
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
$("auto").onchange = () => { if (!$("auto").checked) stopAudio(); };
synth?.getVoices();
restart();

function percent(known, total) {
  return total ? Math.round(100 * known / total) + " %" : "–";
}

function showByte() {
  const { key, offset, pageSize, stored, value, source } = review.inspect(card);
  const hex = n => "0x" + n.toString(16).padStart(2, "0").toUpperCase();
  $("storageKey").textContent = key;
  $("storageInfo").textContent = `${source} · Base64 · offset ${offset} B v bloku ${pageSize} B`;
  $("byteValue").textContent = `Použitá hodnota ${hex(value)} = ${value} · v localStorage ${stored === null ? "–" : hex(stored)}`;
  const marker = value ? 7 - Math.floor(Math.log2(value)) : -1;
  $("bits").replaceChildren(...Array.from(value.toString(2).padStart(8, "0"), (bit, i) => {
    const cell = document.createElement("span");
    cell.textContent = bit;
    cell.className = marker < 0 || i < marker ? "unused" : i === marker ? "marker" : bit === "1" ? "hit" : "miss";
    cell.title = `Bit ${7 - i}`;
    return cell;
  }));
}

$("openStats").onclick = event => {
  event.preventDefault();
  const totals = review.totals();
  const { known, missed, retries, fixed } = review.session;
  $("totalCount").textContent = totals ? totals.known + totals.missed : "–";
  $("totalKnown").textContent = totals?.known ?? "–";
  $("totalMissed").textContent = totals?.missed ?? "–";
  $("sessionStats").textContent = `Od načtení stránky · ${known + missed} odpovědí · věděl ${percent(known, known + missed)} · úspěšné opravy ${fixed}/${retries}` +
    (review.incomplete() ? " · Některá data se nepodařilo uložit." : "");

  let seen = 0, total = 0;
  let topicName;
  $("topicStats").replaceChildren(...catalog().map(({ topic, cards }) => {
    const name = $("topic").querySelector(`option[value="${topic}"]`).textContent.split(" · ")[0];
    const row = document.createElement("tr");
    if (cards.some(item => item.id === card.id)) {
      topicName = name;
      row.className = "current";
    }
    const histories = cards.map(review.grades).filter(grades => grades.length);
    const answers = histories.flat();
    total += cards.length;
    seen += histories.length;
    row.insertCell().textContent = name;
    row.insertCell().textContent = `${histories.length}/${cards.length}`;
    row.insertCell().textContent = percent(answers.filter(Boolean).length, answers.length);
    return row;
  }));
  $("coverage").textContent = `${seen} z ${total} karet · ${total - seen} zbývá · ${percent(seen, total)}`;
  $("coverageBar").max = total;
  $("coverageBar").value = seen;

  $("cardId").textContent = "#" + card.id;
  const direction = card.base ? "" : card.reverse ? " · AJ → ČJ" : " · ČJ → AJ";
  $("cardInfo").textContent = topicName + direction + (card.retry ? " · oprava" : " · běžný tah");
  $("cardPrompt").textContent = card.forms ? card.base + " · " + card.cs : $("prompt").textContent;
  const grades = review.grades(card);
  $("grades").replaceChildren(...grades.map(known => {
    const item = document.createElement("span");
    item.className = known ? "hit" : "miss";
    item.textContent = known ? "✓" : "✗";
    item.title = known ? "Věděl" : "Nevěděl";
    return item;
  }));
  const weight = review.weight(card).toLocaleString("cs", { maximumFractionDigits: 2 });
  const result = grades.length ? `Věděl ${grades.filter(Boolean).length}/${grades.length} · nejnovější vpravo` : "Nová karta";
  $("cardWeight").textContent = result + ` · váha při losování ${weight}×`;
  showByte();
  $("stats").showModal();
  $("stats").scrollTop = 0;
};
