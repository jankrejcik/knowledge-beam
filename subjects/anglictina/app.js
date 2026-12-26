import { lesson, matches } from "./lesson.js";

const $ = id => document.getElementById(id);
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const canRecord = window.MediaRecorder && navigator.mediaDevices?.getUserMedia;
const synth = window.speechSynthesis;
let deck = [], card, active, recordingURL, utterance;
let useRecognition = Boolean(Recognition);

function speak(text, rate = 0.9) {
  $("recording").pause();
  $("status").textContent = "";
  const unavailable = () => $("status").textContent = "Anglický hlas se nepodařilo přehrát.";
  if (!synth) return unavailable();
  synth.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  utterance = voice;
  voice.lang = "en-GB";
  voice.rate = rate;
  const voices = synth.getVoices();
  voice.voice = voices.find(v => v.lang === "en-GB") || voices.find(v => /^en/i.test(v.lang)) || null;
  voice.onerror = () => { if (voice === utterance) unavailable(); };
  synth.speak(voice);
}

function micReady() {
  $("mic").hidden = !useRecognition && !canRecord;
  $("micText").textContent = useRecognition ? "Odpovědět hlasem" : "Nahrát odpověď";
  $("hint").textContent = useRecognition
    ? "Porovnáme přepis s řešením. Prohlížeč může zvuk odeslat ke zpracování."
    : canRecord ? "Bez přepisu. Vlastní nahrávku si porovnáš se vzorem."
      : "Hlasový vstup není dostupný. Odpověz si nahlas a odkryj řešení.";
}

function cancelInput() {
  const session = active;
  active = null;
  session?.stop?.();
  clearTimeout(session?.timer);
  micReady();
}

function reset() {
  cancelInput();
  utterance = null;
  synth?.cancel();
  if (recordingURL) {
    $("recording").pause();
    $("recording").removeAttribute("src");
    URL.revokeObjectURL(recordingURL);
    recordingURL = null;
  }
  $("recording").hidden = true;
  $("answer").value = "";
  $("status").textContent = "";
  $("result").hidden = true;
  $("attempt").hidden = false;
}

function next() {
  reset();
  if (!deck.length) deck = lesson($("topic").value, $("direction").value);
  card = deck.shift();
  $("directionLabel").hidden = !!card.base;
  $("listen").hidden = !card.reverse;
  $("normal").textContent = card.base ? "Celá věta" : "Celé spojení";
  $("task").textContent = card.base ? `Doplň správný tvar slovesa ${card.base}`
    : "Přelož zvýrazněné slovo do " + (card.reverse ? "češtiny" : "angličtiny");
  $("prompt").lang = card.base || card.reverse ? "en" : "cs";
  const target = card.focus || "_";
  const index = card.prompt.lastIndexOf(target);
  const mark = document.createElement("mark");
  mark.textContent = card.focus || "___";
  $("prompt").replaceChildren(card.prompt.slice(0, index), mark, card.prompt.slice(index + target.length));
  $("answer").lang = card.reverse ? "cs" : "en";
  if ($("typing").open) $("answer").focus();
}

function reveal(value) {
  cancelInput();
  $("attempt").hidden = true;
  $("result").hidden = false;
  $("status").textContent = "";
  $("feedback").textContent = !value ? "Vzorová odpověď" : matches(card, value)
    ? "Správně" : `„${value}“ se liší od vzoru. Porovnej si odpověď.`;
  $("solution").lang = card.reverse ? "cs" : "en";
  $("solution").textContent = card.base ? card.en : card.answer;
  $("example").textContent = card.rule || card.en + " · " + card.cs;
  $("example").lang = card.rule ? "en" : "cs";
  $("next").focus({preventScroll: true});
  if ($("auto").checked) speak(card.en);
}

function fail(session, message, fallback = false) {
  if (session !== active) return;
  if (fallback) useRecognition = false;
  cancelInput();
  $("status").textContent = message;
}

function recognize(session) {
  const retry = () => fail(session, "Nerozuměl jsem. Zkus to znovu.");
  const unavailable = () => fail(session, "Přepis není dostupný. Zkontroluj oprávnění mikrofonu.", true);
  try {
    const recognition = new Recognition();
    recognition.lang = card.reverse ? "cs-CZ" : "en-GB";
    recognition.onresult = event => {
      if (session !== active) return;
      const value = event.results[0][0].transcript.trim();
      if (value) reveal(value);
      else retry();
    };
    recognition.onerror = event => event.error === "no-speech" ? retry() : unavailable();
    recognition.onend = retry;
    recognition.start();
    session.stop = () => recognition.abort();
    session.timer = setTimeout(retry, 15000);
  } catch { unavailable(); }
}

async function record(session) {
  let stream;
  const release = () => stream?.getTracks().forEach(track => track.stop());
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (active !== session) return release();
    const recorder = new MediaRecorder(stream);
    const chunks = [];
    recorder.ondataavailable = event => chunks.push(event.data);
    recorder.onstop = () => {
      release();
      if (active !== session) return;
      const blob = new Blob(chunks, { type: recorder.mimeType });
      if (!blob.size) return fail(session, "Nahrávka je prázdná. Zkus to znovu.");
      recordingURL = URL.createObjectURL(blob);
      $("recording").src = recordingURL;
      $("recording").hidden = false;
      reveal();
    };
    recorder.start();
    $("micText").textContent = "Dokončit nahrávku";
    session.stop = () => {
      if (recorder.state === "recording") recorder.stop();
      release();
    };
    session.timer = setTimeout(session.stop, 12000);
  } catch {
    release();
    fail(session, "Nahrávání se nezdařilo. Zkontroluj oprávnění mikrofonu.");
  }
}

$("mic").onclick = () => {
  if (active) {
    if (!useRecognition && active.stop) active.stop();
    else cancelInput();
    return;
  }
  synth?.cancel();
  $("status").textContent = "";
  $("micText").textContent = useRecognition ? "Poslouchám… Zrušit" : "Čekám na mikrofon… Zrušit";
  active = {};
  if (useRecognition) recognize(active);
  else record(active);
};
$("topic").onchange = $("direction").onchange = () => { deck = []; next(); };
$("listen").onclick = () => { cancelInput(); speak(card.en); };
$("word").onclick = () => speak(card.english || card.answer);
$("normal").onclick = () => speak(card.en);
$("recording").onplay = () => { utterance = null; synth?.cancel(); };
$("slow").onclick = () => speak(card.en, 0.65);
$("reveal").onclick = () => reveal();
$("retry").onclick = () => { reset(); if ($("typing").open) $("answer").focus(); };
$("next").onclick = next;
$("typing").ontoggle = () => { if ($("typing").open) $("answer").focus(); };
document.querySelector("form").onsubmit = event => {
  event.preventDefault();
  const value = $("answer").value.trim();
  if (value) reveal(value);
};
window.addEventListener("pagehide", reset);
next();
