"use strict";

const ROUND_SIZE = 20;
const FALL_MS = 8500;
const MIN_SPAWN_MS = 2450;
const board = document.querySelector("#game-board");
const start = document.querySelector("#start");
const message = document.querySelector("#game-message");
const results = document.querySelector("#result-list");
const answers = [...document.querySelectorAll(".answers button")];
const cards = new Set();
const scores = { correct: 0, wrong: 0, missed: 0 };
let dictionary = [];
let queue = [];
let playing = false;
let lastFrame = 0;
let untilSpawn = 0;
let drag = null;
let selected = null;

async function loadWords() {
  try {
    const response = await fetch("words.json");
    if (!response.ok) throw new Error(response.statusText);
    const data = await response.json();
    const words = Object.values(data["Vyjmenovaná slova"]).flat();
    if (words.length < ROUND_SIZE || words.some(word =>
      typeof word.prompt !== "string" || word.prompt.split("_").length !== 2 ||
      !answers.some(button => button.textContent === word.answer))) {
      throw new Error("Neplatný slovník");
    }
    dictionary = words;
    start.disabled = false;
    start.textContent = "Spustit kolo";
    message.textContent = "Můžeš také vybrat písmeno a pak kliknout na slovo.";
  } catch (error) {
    console.error(error);
    start.textContent = "Slovník se nepodařilo načíst";
  }
}

function renderScore() {
  for (const [id, value] of Object.entries(scores)) {
    document.getElementById(id).value = value;
  }
  document.querySelector("#progress").value =
    `${scores.correct + scores.wrong + scores.missed} / ${ROUND_SIZE}`;
}

function selectAnswer(button) {
  selected = button;
  for (const answer of answers) answer.setAttribute("aria-pressed", answer === selected);
}

function spawn() {
  const { prompt, answer } = queue.pop();
  const element = document.createElement("button");
  element.className = "falling-word";
  element.type = "button";
  const [before, after] = prompt.split("_");
  const blank = document.createElement("span");
  blank.className = "word-blank";
  blank.textContent = "_";
  element.append(before, blank, after);
  const card = { element, prompt, answer, age: 0, lane: Math.random() };
  element.addEventListener("click", () => {
    if (selected) resolve(card, selected.textContent);
    else message.textContent = "Nejdřív vyber písmeno dole.";
  });
  board.append(element);
  cards.add(card);
}

function resolve(card, choice) {
  if (!cards.delete(card)) return;
  const { element, prompt, answer } = card;
  const outcome = !choice ? "missed" : choice === answer ? "correct" : "wrong";
  scores[outcome]++;
  const solution = prompt.replace("_", answer);
  const label = { correct: "Správně", wrong: "Oprava", missed: "Uteklo" }[outcome];
  message.textContent = `${label} · ${solution}`;
  const item = document.createElement("li");
  item.className = "result-log__item " + outcome;
  const note = document.createElement("small");
  note.textContent = outcome === "wrong" ? `${choice} → ${answer}` : label;
  item.append(solution, note);
  results.prepend(item);
  renderScore();

  element.disabled = true;
  element.classList.remove("target");
  element.classList.add(outcome);
  element.textContent = solution;
  window.setTimeout(() => element.remove(), outcome === "correct" ? 650 : 1200);
  if (choice) selectAnswer(null);
  if (!queue.length && !cards.size) {
    playing = false;
    cancelDrag();
    selectAnswer(null);
    answers.forEach(button => button.disabled = true);
    start.hidden = false;
    start.textContent = `${scores.correct} z ${ROUND_SIZE} správně · Hrát znovu`;
  }
}

// Pick the nearest card inside a small margin. Never use correctness for targeting.
function findTarget() {
  let nearest = null;
  let distance = Infinity;
  if (drag?.moving) {
    for (const card of cards) {
      const r = card.element.getBoundingClientRect();
      const dx = Math.abs(drag.x - r.left - r.width / 2);
      const dy = Math.abs(drag.y - r.top - r.height / 2);
      if (dx <= r.width / 2 + 12 && dy <= r.height / 2 + 12 && dx + dy < distance) {
        nearest = card;
        distance = dx + dy;
      }
    }
  }
  for (const card of cards) card.element.classList.toggle("target", card === nearest);
  return nearest;
}

function cancelDrag() {
  if (!drag) return;
  drag.ghost.remove();
  drag.button.classList.remove("dragging");
  drag = null;
  findTarget();
}

function moveDrag(event) {
  if (event.pointerId !== drag?.id) return;
  drag.x = event.clientX;
  drag.y = event.clientY;
  if (!drag.moving && Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < 5) return;
  drag.moving = true;
  drag.ghost.hidden = false;
  drag.ghost.style.left = drag.x + "px";
  drag.ghost.style.top = drag.y + "px";
  findTarget();
}

for (const button of answers) {
  button.addEventListener("pointerdown", event => {
    if (!playing || drag || event.button !== 0 || !event.isPrimary) return;
    button.setPointerCapture(event.pointerId);
    const ghost = document.createElement("span");
    ghost.className = "ghost";
    ghost.textContent = button.textContent;
    ghost.hidden = true;
    document.body.append(ghost);
    button.classList.add("dragging");
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, button, ghost };
  });
  button.addEventListener("pointermove", moveDrag);
  button.addEventListener("pointerup", event => {
    if (event.pointerId !== drag?.id) return;
    moveDrag(event);
    const target = findTarget();
    const tap = !drag.moving;
    cancelDrag();
    selectAnswer(tap && selected !== button ? button : null);
    if (target) resolve(target, button.textContent);
  });
  button.addEventListener("lostpointercapture", event => {
    if (event.pointerId === drag?.id) cancelDrag();
  });
  button.addEventListener("click", event => {
    if (event.detail === 0) selectAnswer(selected === button ? null : button);
  });
}
window.addEventListener("blur", cancelDrag);
window.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    cancelDrag();
    selectAnswer(null);
  }
});

function frame(now) {
  if (!playing) return;
  const elapsed = Math.max(0, Math.min(100, now - lastFrame));
  lastFrame = now;
  untilSpawn -= elapsed;
  if (queue.length && untilSpawn <= 0) {
    spawn();
    // Keep at least one card plus a gap between consecutive prompts on short screens.
    untilSpawn = Math.max(MIN_SPAWN_MS, FALL_MS * 72 / (board.clientHeight - 92));
  }
  for (const card of cards) {
    card.age += elapsed;
    const { element, age, lane } = card;
    const x = 8 + lane * Math.max(0, board.clientWidth - element.offsetWidth - 16);
    const y = 6 + (board.clientHeight - element.offsetHeight - 40) * age / FALL_MS;
    element.style.transform = `translate(${x}px, ${y}px)`;
    if (age >= FALL_MS) resolve(card, null);
  }
  if (drag) findTarget();
  if (playing) requestAnimationFrame(frame);
}

function startRound() {
  if (!dictionary.length) return;
  cancelDrag();
  selectAnswer(null);
  board.querySelectorAll(".falling-word").forEach(element => element.remove());
  cards.clear();
  results.replaceChildren();
  scores.correct = scores.wrong = scores.missed = 0;
  renderScore();
  queue = [...dictionary];
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  queue.length = ROUND_SIZE;
  untilSpawn = 0;
  start.hidden = true;
  answers.forEach(button => button.disabled = false);
  message.textContent = "Pusť písmeno na zvýrazněném slově.";
  lastFrame = performance.now();
  if (!playing) requestAnimationFrame(frame);
  playing = true;
}

document.querySelector("#restart").addEventListener("click", startRound);
board.addEventListener("click", event => {
  if (!playing && !event.target.closest(".falling-word")) startRound();
});
loadWords();
