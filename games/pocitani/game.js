import { setup } from "../../shared/js/falling.js?v=tray";

const examples = [];
for (let a = 2; a <= 10; a++) {
  for (let b = a; b <= 10; b++) {
    examples.push({ prompt: `${a} × ${b} = _`, answer: String(a * b) });
  }
}

setup(examples, 5, (a, b) => Number(a) - Number(b), {
  fallMs: 14000,
  minSpawnMs: 4500,
});
