"use strict";

const WORD_CATEGORY = "Vyjmenovaná slova";
let words = [];

const FALL_SPEED = 56;
const SPAWN_OFFSET = 72;
const SPAWN_INTERVAL = 3000;
const MAX_WORDS_PER_ROUND = 20;
const REVEAL_DURATION = 2000;
const DEBUG_SPEEDUP = 1;
const HARD_Y_ANSWERS = new Set(["y", "ý"]);
const LONG_VOWEL_ANSWERS = new Set(["í", "ý"]);

const pointer = {
  x: null,
  y: null,
};

const board = document.querySelector("#game-board");
const correctOutput = document.querySelector("#correct");
const wrongOutput = document.querySelector("#wrong");
const missedOutput = document.querySelector("#missed");
const safeOutput = document.querySelector("#safe");
const message = document.querySelector("#game-message");
const restartButton = document.querySelector("#restart");
const resultList = document.querySelector("#result-list");

const game = {
  isDictionaryReady: false,
  isRunning: false,
  isSpawning: true,
  lastFrameTime: 0,
  lastSpawnTime: 0,
  nextWordIndex: 0,
  remainingWordsToSpawn: MAX_WORDS_PER_ROUND,
  correct: 0,
  wrong: 0,
  missed: 0,
  safe: 0,
  words: [],
};

function renderScore() {
  // Keep the child's visible round progress in sync with the game state.
  correctOutput.value = game.correct;
  wrongOutput.value = game.wrong;
  missedOutput.value = game.missed;
  safeOutput.value = game.safe;
}

function validateWords(loadedWords) {
  // Only accept prompts that the game can display and evaluate unambiguously.
  const isValid = loadedWords.every(
    (word) =>
      typeof word.prompt === "string" &&
      (word.prompt.match(/_/g) || []).length === 1 &&
      (HARD_Y_ANSWERS.has(word.answer) || LONG_VOWEL_ANSWERS.has(word.answer) || word.answer === "i"),
  );

  if (!isValid || loadedWords.length === 0) {
    throw new Error("Slovník obsahuje neplatná data.");
  }
}

async function loadWords() {
  // Load the selected learning area once so later category selection can reuse the same data shape.
  try {
    const response = await fetch("words.json");

    if (!response.ok) {
      throw new Error("Slovník se nepodařilo načíst.");
    }

    const dictionary = await response.json();
    const categories = dictionary[WORD_CATEGORY];

    if (!categories || typeof categories !== "object") {
      throw new Error("Požadovaná oblast slovníku neexistuje.");
    }

    const loadedWords = Object.values(categories).flat();
    validateWords(loadedWords);
    words = loadedWords;
    game.isDictionaryReady = true;
    message.textContent = "Připraveno.";
  } catch (error) {
    console.error(error);
    message.textContent = "Slovník se nepodařilo načíst.";
  }
}

function removeWord(fallingWord) {
  // Resolved prompts must leave both the visual board and active round state.
  fallingWord.element.remove();
  game.words = game.words.filter((word) => word !== fallingWord);
  finishGameIfComplete();
}

function shuffleWords() {
  // Give each new round a fresh sequence without repeating a dictionary entry in that round.
  for (let currentIndex = words.length - 1; currentIndex > 0; currentIndex -= 1) {
    const randomIndex = Math.floor(Math.random() * (currentIndex + 1));
    [words[currentIndex], words[randomIndex]] = [words[randomIndex], words[currentIndex]];
  }
}

function finishGameIfComplete() {
  // End the round only after every one of its limited prompts has been resolved.
  if (!game.isSpawning && game.words.length === 0) {
    game.isRunning = false;
    message.textContent = "Kolo skončilo. Pro další hru zvol Začít znovu.";
  }
}

function completedWord(fallingWord) {
  // Use the completed spelling for spoken feedback without exposing the answer on the card.
  return fallingWord.prompt.replace("_", fallingWord.answer);
}

function recordResult(fallingWord, stateClass) {
  // Keep a color-matched record of every choice and missed hard-Y word in this round.
  const item = document.createElement("li");
  item.className = `result-log__item ${stateClass.replace("falling-word--", "result-log__item--")}`;
  item.textContent = completedWord(fallingWord);
  resultList.prepend(item);
}

function resolveClick(fallingWord) {
  // A hard-Y prompt earns a point; an I prompt only explains the mistake.
  if (fallingWord.hasHardY) {
    game.correct += 1;
    message.textContent = `Správně! Slovo ${completedWord(fallingWord)} má Y.`;
  } else {
    game.wrong += 1;
    message.textContent = `Pozor, slovo ${completedWord(fallingWord)} má I.`;
  }

  const stateClass = fallingWord.hasHardY
    ? "falling-word--clicked-correct"
    : "falling-word--clicked-wrong";
  revealWord(fallingWord, stateClass);
  recordResult(fallingWord, stateClass);
  renderScore();
}

function revealWord(fallingWord, stateClass) {
  // Keep the completed spelling visible long enough for the child to learn from the result.
  fallingWord.resolved = true;
  fallingWord.element.disabled = true;
  fallingWord.element.classList.add(stateClass);
  fallingWord.element.replaceChildren(completedWord(fallingWord));
  fallingWord.element.setAttribute("aria-label", `Správná varianta: ${completedWord(fallingWord)}`);
  window.setTimeout(() => removeWord(fallingWord), REVEAL_DURATION);
}

function revealLandedWord(fallingWord) {
  // A landed prompt leaves the active round immediately so the remaining instances can finish it.
  const stateClass = fallingWord.hasHardY ? "falling-word--landed-wrong" : "falling-word--landed";

  if (fallingWord.hasHardY) {
    game.missed += 1;
    message.textContent = `Uteklo slovo ${completedWord(fallingWord)}. Patřilo do něj Y.`;
    recordResult(fallingWord, stateClass);
  } else {
    game.safe += 1;
    message.textContent = `Správně, ${completedWord(fallingWord)} mohlo bezpečně dopadnout.`;
  }

  renderScore();
  removeWord(fallingWord);
}

function spawnWord() {
  // Take the next prompt from the randomized order prepared for this round.
  if (!game.isSpawning) {
    return false;
  }

  const word = words[game.nextWordIndex];
  const element = document.createElement("button");
  const maxLeft = Math.max(8, board.clientWidth - 132);
  const fallingWord = {
    answer: word.answer,
    element,
    hasHardY: HARD_Y_ANSWERS.has(word.answer),
    isLongVowel: LONG_VOWEL_ANSWERS.has(word.answer),
    prompt: word.prompt,
    resolved: false,
    speed: FALL_SPEED * DEBUG_SPEEDUP,
    y: -SPAWN_OFFSET,
  };

  game.nextWordIndex = (game.nextWordIndex + 1) % words.length;
  game.remainingWordsToSpawn -= 1;
  game.isSpawning = game.remainingWordsToSpawn > 0;
  element.className = "falling-word";
  element.type = "button";
  const [prefix, suffix] = word.prompt.split("_");
  const blank = document.createElement("span");
  blank.className = fallingWord.isLongVowel ? "word-blank word-blank--long" : "word-blank";
  blank.textContent = "_";
  element.append(prefix, blank, suffix);
  element.style.left = `${8 + Math.random() * (maxLeft - 8)}px`;
  element.style.transform = `translateY(${-SPAWN_OFFSET}px)`;
  element.setAttribute("aria-label", `Odbouchnout slovo ${completedWord(fallingWord)}`);
  element.addEventListener("click", () => resolveClick(fallingWord));
  board.append(element);
  game.words.push(fallingWord);
  updatePointerHover();
  return true;
}

function updateFallingWords(elapsedSeconds) {
  // Only I prompts can safely reach the ground; missed hard-Y prompts are tracked.
  const boardHeight = board.clientHeight;

  for (const fallingWord of [...game.words]) {
    if (fallingWord.resolved) {
      continue;
    }

    fallingWord.y += fallingWord.speed * elapsedSeconds;
    fallingWord.element.style.transform = `translateY(${fallingWord.y}px)`;

    if (fallingWord.y + fallingWord.element.offsetHeight < boardHeight - 34) {
      continue;
    }

    revealLandedWord(fallingWord);
  }

  updatePointerHover();
}

function updatePointerHover() {
  // Re-evaluate a stationary pointer as animated words pass underneath it.
  let hasPointerHover = false;

  for (const fallingWord of game.words) {
    let isUnderPointer = false;

    if (!fallingWord.resolved && pointer.x !== null && pointer.y !== null) {
      const bounds = fallingWord.element.getBoundingClientRect();
      isUnderPointer =
        pointer.x >= bounds.left &&
        pointer.x <= bounds.right &&
        pointer.y >= bounds.top &&
        pointer.y <= bounds.bottom;
    }

    fallingWord.element.classList.toggle("falling-word--pointer-hover", isUnderPointer);
    hasPointerHover ||= isUnderPointer;
  }

  board.classList.toggle("game-board--word-under-pointer", hasPointerHover);
}

function startGame() {
  // Start a fresh falling sequence only when the child explicitly chooses the play area.
  if (game.isRunning) {
    return;
  }

  if (!game.isDictionaryReady) {
    message.textContent = "Slovník se načítá.";
    return;
  }

  if (!game.isSpawning) {
    message.textContent = "Kolo skončilo. Pro další hru zvol Začít znovu.";
    return;
  }

  game.isRunning = true;
  game.lastFrameTime = performance.now();
  game.lastSpawnTime = game.lastFrameTime;
  shuffleWords();
  board.classList.remove("game-board--ready");
  message.textContent = "Hra běží.";
  spawnWord();
}

function gameLoop(timestamp) {
  // Animate independently of frame rate to keep the game equally playable on slower devices.
  if (game.isRunning) {
    const elapsedSeconds = (timestamp - game.lastFrameTime) / 1000;
    game.lastFrameTime = timestamp;
    updateFallingWords(elapsedSeconds);

    if (game.isSpawning && timestamp - game.lastSpawnTime > SPAWN_INTERVAL / DEBUG_SPEEDUP) {
      spawnWord();
      game.lastSpawnTime = timestamp;
    }
  }

  window.requestAnimationFrame(gameLoop);
}

function restartGame() {
  // Clear the round while waiting for the child to begin the next one from the play area.
  game.words.forEach((fallingWord) => fallingWord.element.remove());
  game.words = [];
  game.isRunning = false;
  game.isSpawning = true;
  game.nextWordIndex = 0;
  game.remainingWordsToSpawn = MAX_WORDS_PER_ROUND;
  game.correct = 0;
  game.wrong = 0;
  game.missed = 0;
  game.safe = 0;
  game.lastFrameTime = 0;
  game.lastSpawnTime = 0;
  board.classList.add("game-board--ready");
  message.textContent = game.isDictionaryReady ? "Připraveno." : "Slovník se načítá.";
  resultList.replaceChildren();
  renderScore();
}

restartButton.addEventListener("click", restartGame);
board.addEventListener("click", startGame);
board.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  updatePointerHover();
});
board.addEventListener("pointerleave", () => {
  pointer.x = null;
  pointer.y = null;
  updatePointerHover();
});
board.classList.add("game-board--ready");
renderScore();
message.textContent = "Načítání slov...";
loadWords();
window.requestAnimationFrame(gameLoop);