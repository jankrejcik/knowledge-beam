document.querySelector(".game-layout").innerHTML = `
  <section class="play-area" aria-label="Herní plocha">
    <div class="scoreboard" aria-label="Skóre hry">
      <p><span>Správně</span><output id="correct">0</output></p>
      <p><span>Chyby</span><output id="wrong">0</output></p>
      <p><span>Uteklo</span><output id="missed">0</output></p>
      <p><span>Hotovo</span><output id="progress">0</output></p>
    </div>

    <div class="game-board" id="game-board">
      <div class="game-board__sky" aria-hidden="true"></div>
      <div class="game-board__floor" aria-hidden="true"></div>
      <button type="button" class="restart-button" id="start" disabled>Načítám…</button>
    </div>
    <div class="answers" role="group" aria-label="Zásobník odpovědí"></div>
    <p class="game-message" id="game-message" aria-live="polite"></p>
  </section>

  <aside class="result-log" aria-labelledby="result-log-heading">
    <h2 id="result-log-heading">Výsledky kola</h2>
    <ul class="result-log__list" id="result-list" aria-live="polite"></ul>
  </aside>`;

let roundSize;
let compareAnswers;
let fallMs;
let minSpawnMs;
const board = document.querySelector("#game-board");
const start = document.querySelector("#start");
const message = document.querySelector("#game-message");
const results = document.querySelector("#result-list");
const tray = document.querySelector(".answers");
let answers = [];
const cards = new Set();
const scores = { correct: 0, wrong: 0, missed: 0 };
let getPool;
let queue = [];
let playing = false;
let lastFrame = 0;
let untilSpawn = 0;
let drag = null;
let selected = null;

export function setup(pool, size, compare, timing = {}) {
  fallMs = timing.fallMs ?? 8500;
  minSpawnMs = timing.minSpawnMs ?? 2450;
  getPool = typeof pool === "function" ? pool : () => pool;
  roundSize = size;
  compareAnswers = compare;
  start.disabled = false;
  start.textContent = "Spustit kolo";
  message.textContent = "Odpověď můžeš také vybrat a pak klepnout na kartu.";
  renderScore();
  prepareRound();
}

function prepareRound() {
  queue = [...getPool()];
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  queue.length = roundSize;
  answers = queue.map(card => card.answer).sort(compareAnswers).map(makeTile);
  tray.replaceChildren(...answers);
  tray.style.setProperty("--count", roundSize);
}

function consume(answer, used) {
  // On landing, prefer a duplicate that the player is not holding.
  const matches = answers.filter(tile => !tile.disabled && tile.textContent === answer);
  const tile = matches.includes(used) ? used :
    matches.find(tile => tile !== drag?.button && tile !== selected) ?? matches[0];
  if (drag?.button === tile) cancelDrag();
  if (selected === tile) selectAnswer(null);
  tile.disabled = true;
  tile.classList.add("spent");
}

function renderScore() {
  for (const [id, value] of Object.entries(scores)) {
    document.getElementById(id).value = value;
  }
  document.querySelector("#progress").value =
    `${scores.correct + scores.wrong + scores.missed} / ${roundSize}`;
}

function selectAnswer(button) {
  selected = button;
  for (const answer of answers) answer.setAttribute("aria-pressed", answer === selected);
}

function spawn() {
  const { prompt, answer, focus, solution } = queue.pop();
  const element = document.createElement("button");
  element.className = "falling-word";
  element.type = "button";
  const target = focus ?? "_";
  // Only split once: the verb in "pack a backpack" also occurs inside the noun.
  const index = prompt.indexOf(target);
  const part = document.createElement("span");
  part.className = focus ? "word-focus" : "word-blank";
  part.textContent = target;
  element.append(prompt.slice(0, index), part, prompt.slice(index + target.length));
  const card = { element, solution: solution ?? prompt.replace("_", answer), answer, age: 0, lane: Math.random() };
  element.addEventListener("click", () => {
    if (selected) resolve(card, selected);
    else message.textContent = "Nejdřív vyber odpověď dole.";
  });
  board.append(element);
  cards.add(card);
}

function resolve(card, used) {
  if (!cards.delete(card)) return;
  const { element, solution, answer } = card;
  const choice = used?.textContent;
  const outcome = !choice ? "missed" : choice === answer ? "correct" : "wrong";
  if (outcome !== "wrong") consume(answer, used);
  scores[outcome]++;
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
    start.textContent = `${scores.correct} z ${roundSize} správně · Hrát znovu`;
  }
}

// Use the visible tile for both the highlight and the final drop.
function findTarget() {
  let nearest = null;
  let largest = 0;
  if (drag?.moving) {
    const tile = drag.ghost.getBoundingClientRect();
    for (const card of cards) {
      const r = card.element.getBoundingClientRect();
      const width = Math.min(tile.right, r.right) - Math.max(tile.left, r.left);
      const height = Math.min(tile.bottom, r.bottom) - Math.max(tile.top, r.top);
      if (width > 0 && height > 0 && width * height > largest) {
        nearest = card;
        largest = width * height;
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

function makeTile(value) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = value;
  button.disabled = true;
  if (value === "y" || value === "ý") button.className = "hard";
  button.addEventListener("pointerdown", event => {
    if (!playing || drag || event.button !== 0 || !event.isPrimary) return;
    button.setPointerCapture(event.pointerId);
    const ghost = document.createElement("span");
    ghost.className = "ghost " + button.className;
    if (event.pointerType === "touch") ghost.classList.add("touch");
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
    if (target) resolve(target, button);
  });
  button.addEventListener("lostpointercapture", event => {
    if (event.pointerId === drag?.id) cancelDrag();
  });
  button.addEventListener("click", event => {
    if (event.detail === 0) selectAnswer(selected === button ? null : button);
  });
  return button;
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
    untilSpawn = Math.max(minSpawnMs, fallMs * 72 / (board.clientHeight - 92));
  }
  for (const card of cards) {
    card.age += elapsed;
    const { element, age, lane } = card;
    const x = 8 + lane * Math.max(0, board.clientWidth - element.offsetWidth - 16);
    const y = 6 + (board.clientHeight - element.offsetHeight - 40) * age / fallMs;
    element.style.transform = `translate(${x}px, ${y}px)`;
    if (age >= fallMs) resolve(card, null);
  }
  if (drag) findTarget();
  if (playing) requestAnimationFrame(frame);
}

function startRound() {
  if (!getPool) return;
  cancelDrag();
  selectAnswer(null);
  board.querySelectorAll(".falling-word").forEach(element => element.remove());
  cards.clear();
  results.replaceChildren();
  scores.correct = scores.wrong = scores.missed = 0;
  renderScore();
  if (playing || !queue.length) prepareRound();
  untilSpawn = 0;
  start.hidden = true;
  answers.forEach(button => button.disabled = false);
  message.textContent = "Pusť dílek na zvýrazněné kartě.";
  lastFrame = performance.now();
  if (!playing) requestAnimationFrame(frame);
  playing = true;
}

document.querySelector("#restart").addEventListener("click", startRound);
board.addEventListener("click", event => {
  if (!playing && !event.target.closest(".falling-word")) startRound();
});
