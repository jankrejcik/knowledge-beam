import { setup } from "../../shared/js/falling.js?v=tray";

const letters = ["i", "í", "y", "ý"];
try {
  const response = await fetch("words.json");
  if (!response.ok) throw new Error(response.statusText);
  const data = await response.json();
  const words = Object.values(data["Vyjmenovaná slova"]).flat();
  if (words.length < 10 || words.some(word =>
    typeof word.prompt !== "string" || word.prompt.split("_").length !== 2 ||
    !letters.includes(word.answer))) {
    throw new Error("Neplatný slovník");
  }
  setup(words, 10, (a, b) => letters.indexOf(a) - letters.indexOf(b));
} catch (error) {
  console.error(error);
  document.querySelector("#start").textContent = "Slovník se nepodařilo načíst";
}
