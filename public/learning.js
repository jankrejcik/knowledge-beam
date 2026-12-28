import { clampLevel } from "./curriculum.js";

import { edition } from "./edition.js";

// Starting points within this catalogue. These are not proficiency certificates.
export const starts = edition.starts ?? {
  auto:   [7, "Odhadnout podle prvních odpovědí", "Stačí začít procvičovat. Prvních 12 samostatných odpovědí nám pomůže odhadnout obtížnost. Pak ji ladíme pro každou oblast zvlášť."],
  basic:  [2, "Začínám", "Začneme krátkými spojeními jako read a book a drink some water."],
  daily:  [12, "Už se domluvím", "Běžné situace jako catch the bus nebo buy a ticket."],
  harder: [21, "Chci náročnější úlohy", "Zkusíme i přesnější výrazy jako avoid a collision a request permission."],
  bronze: [4, "Wow! Bronze · 3. třída", "Třeba draw a picture, open the window a jednoduché věty s am, is, are."],
  silver: [8, "Wow! Silver · 4. třída", "Třeba finish the homework, ride a bike a tvary sloves v přítomném čase."],
  gold:   [12, "Wow! Gold · 5. třída", "Třeba borrow a pencil, catch the bus a věty s have a has."],
  kids12: [2, "Kid’s Box 1–2", "Jednoduchá slova jako book, cat a water a krátké věty s be."],
  kids34: [6, "Kid’s Box 3–4", "Každodenní spojení jako help a friend nebo wash your hands."],
  kids56: [10, "Kid’s Box 5–6", "Třeba send a message, buy a ticket a tvary sloves v přítomném čase."],
  project1: [9, "Project 1", "Třeba clean the room, ride a bike a tvary sloves be a have."],
  project2: [13, "Project 2", "Třeba cross the street, forget the umbrella a tvary slovesa go."],
  project3: [17, "Project 3", "Třeba explain the rules, solve a problem a tvary slovesa choose."],
};

export const startGroups = edition.starts ? [["Podle zkušeností", Object.keys(starts)]] : [
  ["Podle zkušeností", ["auto", "basic", "daily", "harder"]],
  ["Wow! English", ["bronze", "silver", "gold"]],
  ["Kid’s Box", ["kids12", "kids34", "kids56"]],
  ["Project", ["project1", "project2", "project3"]],
];

export function suggestIrregular(start) {
  return start !== "auto" && starts[start][0] >= 9;
}

const intervals = [1, 1, 3, 7, 14, 30, 90];
const blockSize = 128;
const dayMs = 86400000;
export function today() {
  const d = new Date(Date.now());
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / dayMs);
}

export function createLearning(prefix, storage) {
  const store = () => storage ?? globalThis.localStorage;
  const key = prefix + "levels";
  let model = { start: "auto", baseline: starts.auto[0], count: 0, levels: {} };
  let saved = true;
  try {
    const data = JSON.parse(store().getItem(key));
    if (data && Object.hasOwn(starts, data.start) && Number.isFinite(data.baseline) &&
        Number.isInteger(data.count) && data.levels && Object.values(data.levels).every(Number.isFinite)) model = data;
  } catch { saved = false; }

  function save() {
    try {
      store().setItem(key, JSON.stringify(model));
      saved = true;
    } catch { saved = false; }
  }

  function setStart(start) {
    if (!Object.hasOwn(starts, start)) return;
    model = { start, baseline: starts[start][0], count: 0, levels: {} };
    save();
  }

  // Local calendar day (little endian) and interval index. Zero day is unseen.
  const pages = new Map();
  function page(skill) {
    const index = Math.floor(skill / blockSize);
    if (!pages.has(index)) {
      const key = prefix + "plan:" + index;
      let bytes = new Uint8Array(blockSize * 3);
      let invalid = false;
      try {
        const raw = store().getItem(key);
        if (raw) {
          const data = Uint8Array.from(atob(raw), c => c.charCodeAt(0));
          if (data.length !== bytes.length) throw Error("Invalid schedule");
          bytes = data;
        }
      } catch { invalid = true; }
      pages.set(index, { key, bytes, invalid, dirty: false });
    }
    return pages.get(index);
  }

  function schedule(skill) {
    const { bytes } = page(skill);
    const i = skill % blockSize * 3;
    const day = bytes[i] | bytes[i + 1] << 8;
    const stage = Math.min(bytes[i + 2], intervals.length - 1);
    return { day, stage, due: day ? day + intervals[stage] : 0 };
  }

  const placing = () => model.start === "auto" && model.count < 12;
  const level = track => clampLevel(model.levels[track] ?? model.baseline);
  const round = n => Math.round(clampLevel(n) * 100) / 100;

  function adjust(card, correct) {
    // At matching difficulty aim for roughly 83% independent recall.
    const expected = Math.min(.98, Math.max(.22, .83 + (level(card.track) - card.level) * .04));
    const delta = Number(correct) - expected;
    if (placing()) {
      model.baseline = round(model.baseline + 6 * delta);
      model.count++;
    } else {
      model.levels[card.track] = round(level(card.track) + 1.6 * delta);
    }
    save();
  }

  function record(card, grade) {
    if (card.skill == null) return true;
    const day = today();
    const prior = schedule(card.skill);
    const correct = grade === "known";
    // A quick correction cannot advance an interval or raise the estimated level.
    const independent = !card.retry && prior.day !== day && (!correct || prior.due <= day);
    if (independent && !card.focused) adjust(card, correct);
    if (correct && !independent) return saved;
    const stage = correct ? Math.min(prior.stage + 1, intervals.length - 1) : 0;
    const block = page(card.skill);
    const i = card.skill % blockSize * 3;
    block.bytes.set([day & 255, day >> 8, stage], i);
    if (block.invalid) return false;
    try {
      store().setItem(block.key, btoa(String.fromCharCode(...block.bytes)));
      block.dirty = false;
    } catch { block.dirty = true; }
    return saved && !block.dirty;
  }

  return { record, setStart, schedule, level, placing,
    start: () => model.start, remaining: () => placing() ? 12 - model.count : 0,
    incomplete: () => !saved || [...pages.values()].some(p => p.dirty || p.invalid) };
}
