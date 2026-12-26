import { setup } from "../../shared/js/falling.js";
import { questions } from "./questions.js";

const settings = document.querySelector("#settings");
const { topic, direction } = settings.elements;
const params = new URLSearchParams(location.search);
for (const select of [topic, direction]) {
  const value = params.get(select.name);
  if ([...select.options].some(option => option.value === value)) select.value = value;
}

const grammar = topic.value === "be";
direction.hidden = grammar;
document.body.classList.toggle("grammar", grammar);
document.querySelector(".game-rule").textContent = grammar
  ? "Doplň do věty am, is nebo are."
  : "Přetáhni překlad zvýrazněného slova na kartu.";

// Each configuration has its own URL and starts with a fresh tray.
settings.addEventListener("change", () => settings.requestSubmit());
const order = new Intl.Collator(direction.value === "cs-en" ? "en" : "cs");
setup(() => questions(topic.value, direction.value), 5, order.compare, {
  fallMs: 14000,
  minSpawnMs: 4500,
});
