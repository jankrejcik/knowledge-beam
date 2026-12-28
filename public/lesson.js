import { beSentences, words, variants } from "./content.js";
import { edition } from "./edition.js";
import { describe } from "./curriculum.js";
import { activeLimit, adaptivePicker } from "./selection.js";
import { translations } from "./translations.js";
import { preliminarySubjects } from "./preliminary.js";
import { supplementalSubjects } from "./supplemental-sentences.js";

// ID, base form, past simple, past participle, Czech meaning (British English).
// Permanent first card ID per row (1 slot). Never renumber or reuse.
const irregular = [
  [549, "Be", "Was / Were", "Been", "Být"],
  [550, "Become", "Became", "Become", "Stát se"],
  [551, "Begin", "Began", "Begun", "Začít"],
  [552, "Bend", "Bent", "Bent", "Ohnout"],
  [553, "Bite", "Bit", "Bitten", "Kousnout"],
  [554, "Blow", "Blew", "Blown", "Foukat"],
  [555, "Break", "Broke", "Broken", "Rozbít"],
  [556, "Bring", "Brought", "Brought", "Přinést"],
  [557, "Build", "Built", "Built", "Stavět"],
  [558, "Buy", "Bought", "Bought", "Koupit"],
  [559, "Catch", "Caught", "Caught", "Chytit"],
  [560, "Choose", "Chose", "Chosen", "Vybrat"],
  [561, "Come", "Came", "Come", "Přijít"],
  [562, "Cost", "Cost", "Cost", "Stát (o ceně)"],
  [563, "Cut", "Cut", "Cut", "Řezat"],
  [564, "Dig", "Dug", "Dug", "Kopat"],
  [565, "Do", "Did", "Done", "Dělat"],
  [566, "Draw", "Drew", "Drawn", "Kreslit"],
  [567, "Drink", "Drank", "Drunk", "Pít"],
  [568, "Drive", "Drove", "Driven", "Řídit"],
  [569, "Eat", "Ate", "Eaten", "Jíst"],
  [570, "Fall", "Fell", "Fallen", "Spadnout"],
  [571, "Feed", "Fed", "Fed", "Krmit"],
  [572, "Feel", "Felt", "Felt", "Cítit"],
  [573, "Fight", "Fought", "Fought", "Bojovat"],
  [574, "Find", "Found", "Found", "Najít"],
  [575, "Fly", "Flew", "Flown", "Létat"],
  [576, "Forget", "Forgot", "Forgotten", "Zapomenout"],
  [577, "Forgive", "Forgave", "Forgiven", "Odpustit"],
  [578, "Freeze", "Froze", "Frozen", "Zmrznout"],
  [579, "Get", "Got", "Got", "Dostat"],
  [580, "Give", "Gave", "Given", "Dát"],
  [581, "Go", "Went", "Gone", "Jít"],
  [582, "Grow", "Grew", "Grown", "Růst"],
  [583, "Have", "Had", "Had", "Mít"],
  [584, "Hear", "Heard", "Heard", "Slyšet"],
  [585, "Hide", "Hid", "Hidden", "Schovat"],
  [586, "Hit", "Hit", "Hit", "Udeřit"],
  [587, "Hold", "Held", "Held", "Držet"],
  [588, "Hurt", "Hurt", "Hurt", "Ublížit"],
  [589, "Keep", "Kept", "Kept", "Ponechat si"],
  [590, "Know", "Knew", "Known", "Vědět, znát"],
  [591, "Learn", "Learnt", "Learnt", "Učit se"],
  [592, "Leave", "Left", "Left", "Odejít"],
  [593, "Lend", "Lent", "Lent", "Půjčit někomu"],
  [594, "Let", "Let", "Let", "Dovolit"],
  [595, "Lie", "Lay", "Lain", "Ležet"],
  [596, "Light", "Lit", "Lit", "Zapálit"],
  [597, "Lose", "Lost", "Lost", "Ztratit"],
  [598, "Make", "Made", "Made", "Vyrobit"],
  [599, "Mean", "Meant", "Meant", "Znamenat"],
  [600, "Meet", "Met", "Met", "Potkat"],
  [601, "Pay", "Paid", "Paid", "Platit"],
  [602, "Put", "Put", "Put", "Položit"],
  [603, "Read", "Read", "Read", "Číst"],
  [604, "Ride", "Rode", "Ridden", "Jet na kole nebo na koni"],
  [605, "Ring", "Rang", "Rung", "Zvonit"],
  [606, "Rise", "Rose", "Risen", "Stoupat"],
  [607, "Run", "Ran", "Run", "Běžet"],
  [608, "Say", "Said", "Said", "Říct"],
  [609, "See", "Saw", "Seen", "Vidět"],
  [610, "Sell", "Sold", "Sold", "Prodat"],
  [611, "Send", "Sent", "Sent", "Poslat"],
  [612, "Shake", "Shook", "Shaken", "Třást"],
  [613, "Shine", "Shone", "Shone", "Svítit"],
  [614, "Shoot", "Shot", "Shot", "Střílet"],
  [615, "Show", "Showed", "Shown", "Ukázat"],
  [616, "Shut", "Shut", "Shut", "Zavřít"],
  [617, "Sing", "Sang", "Sung", "Zpívat"],
  [618, "Sit", "Sat", "Sat", "Sedět"],
  [619, "Sleep", "Slept", "Slept", "Spát"],
  [620, "Speak", "Spoke", "Spoken", "Mluvit"],
  [621, "Spend", "Spent", "Spent", "Utratit, strávit čas"],
  [622, "Stand", "Stood", "Stood", "Stát na nohou"],
  [623, "Steal", "Stole", "Stolen", "Ukrást"],
  [624, "Swim", "Swam", "Swum", "Plavat"],
  [625, "Take", "Took", "Taken", "Vzít"],
  [626, "Teach", "Taught", "Taught", "Učit někoho"],
  [627, "Tear", "Tore", "Torn", "Roztrhnout"],
  [628, "Tell", "Told", "Told", "Vyprávět"],
  [629, "Think", "Thought", "Thought", "Myslet"],
  [630, "Throw", "Threw", "Thrown", "Hodit"],
  [631, "Understand", "Understood", "Understood", "Rozumět"],
  [632, "Wake", "Woke", "Woken", "Probudit se"],
  [633, "Wear", "Wore", "Worn", "Nosit na sobě"],
  [634, "Win", "Won", "Won", "Vyhrát"],
  [635, "Write", "Wrote", "Written", "Psát"],
];

// Permanent first card ID per row (8 slots). Never renumber or reuse.
const patterns = [
  [636, "have", "has", "a bike"], [644, "have", "has", "time"],
  [652, "have", "has", "a question"], [660, "have", "has", "a dog"],
  [668, "play", "plays", "tennis"], [676, "read", "reads", "every day"],
  [684, "watch", "watches", "TV"], [692, "study", "studies", "English"],
  [700, "go", "goes", "to school"], [708, "do", "does", "the dishes"],
  [716, "like", "likes", "music"], [724, "wash", "washes", "the car"],
];

// Offsets are part of saved IDs.
const subjects = [[0, "I"], [1, "You"], [2, "We"], [3, "They"], [4, "He"], [5, "She"], [6, "Tom"], [7, "My sister"]];

const people = [
  ["She", "They"], ["My brother", "We"], ["Leo", "You"], ["He", "I"],
  ["Anna", "My friends"], ["My sister", "Tom and Mia"], ["Dad", "The children"],
];
const specialSubjects = {
  be: ["He", "They"], cost: ["The ticket", "The tickets"], freeze: ["The lake", "The lakes"],
  mean: ["This gift", "These gifts"], rise: ["The balloon", "The balloons"],
  shine: ["The sun", "The stars"], grow: ["The plant", "The plants"],
  happen: ["It", "These things"], fetch: ["The dog", "The dogs"],
  sound: ["The noise", "The voices"], land: ["The spaceship", "The astronauts"],
  "take ten minutes": ["The walk", "The lessons"],
  "take off": ["The plane", "The planes"],
};

// Modal forms and fixed examples that do not practise present-tense agreement.
const translationOnly = new Set(["can", "could", "may", "might", "must", "ought", "shall", "should", "will", "would",
  "used to", "afford", "have got", "let's", "would like"]);

function thirdPerson(base) {
  // Only the verb changes in expressions such as "go out" and "look after".
  const space = base.indexOf(" ");
  if (space !== -1) return thirdPerson(base.slice(0, space)) + base.slice(space);
  if (base === "be") return "is";
  if (base === "have") return "has";
  if (base === "video") return "videos";
  if (/[^aeiou]y$/.test(base)) return base.slice(0, -1) + "ies";
  return base + (/(s|sh|ch|x|z|o)$/.test(base) ? "es" : "s");
}

const beRule = "I am · he / she / it is · you / we / they are";

function grammar(topic) {
  if (topic === "be") {
    return beSentences.map(([id, prompt, answer]) => ({ id,
      prompt, answer, base: "be", en: prompt.replace("_", answer), rule: beRule,
    }));
  }
  const cards = [];
  for (const [id, base, third, rest] of patterns) {
    for (const [offset, subject] of subjects) {
      const single = ["He", "She", "Tom", "My sister"].includes(subject);
      const answer = single ? third : base;
      const prompt = subject + " _ " + rest + ".";
      cards.push({ id: id + offset, prompt, answer, base, subject, en: prompt.replace("_", answer),
        rule: `He / she / it → ${third} · I / you / we / they → ${base}` });
    }
  }
  const existing = new Set(patterns.map(row => row[1]));
  for (const { id, english: base, en, tags } of [...words("verbs"), ...words("phrasal")]) {
    if (existing.has(base) || translationOnly.has(base)) continue;
    const pair = preliminarySubjects.get(id) ?? supplementalSubjects.get(id) ??
      specialSubjects[en] ?? specialSubjects[base] ?? people[(id / 2) % people.length];
    const third = thirdPerson(base);
    const other = base.replace(/^be\b/, "are");
    let rule = `He / she / it → ${third} · I / you / we / they → ${other}`;
    if (base === "be") rule = beRule;
    if (base.startsWith("be ")) rule = `I → am${base.slice(2)} · he / she / it → ${third} · you / we / they → ${other}`;
    if (pair[1] === "It doesn't") rule = `It → ${third} · It doesn't → ${other}`;
    for (const [offset, subject] of pair.entries()) {
      const answer = offset === 0 ? third : other;
      const rest = en.slice(base.length + 1).replace(/^your /, "the ");
      const prompt = subject + " _ " + rest + ".";
      cards.push({ id: 1000 + id + offset, concept: id, base, subject, answer, prompt, en: prompt.replace("_", answer),
        rule, tags });
    }
  }
  return cards;
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

// One shared stream for all vocabulary topics. Grammar and retries do not
// consume a slot in the next four translations.
function mixedDirections() {
  let batch = [];
  return () => {
    if (!batch.length) batch = shuffle(["en", "en", "en", "cs"]);
    return batch.pop();
  };
}

function lesson(topic, direction) {
  if (topic === "irregular") {
    return irregular.map(([id, base, past, participle, cs]) => ({
      id, base, cs, forms: [base, past, participle], rule: variants[base],
      // Isolated "read" needs a pronunciation hint for speech synthesis.
      promptSpeech: base === "Read" ? "Reed" : base,
      speech: base === "Read" ? "Reed, red, red." : `${base}, ${past.replace(" / ", ", ")}, ${participle}.`,
    }));
  }
  if (["be", "present"].includes(topic)) {
    const cards = grammar(topic);
    for (const card of cards) card.cs = translations.get(card.id);
    return cards;
  }
  const names = topic === "all" ? vocabulary : [topic];
  const entries = names.flatMap(name => (edition.words ?? words)(name).map(entry => ({ ...entry, topic: name })));
  if (direction === "mix") shuffle(entries);
  const nextDirection = mixedDirections();
  return entries.map(entry => {
    const reverse = (direction === "mix" ? nextDirection() : direction) === "cs";
    return { ...entry, id: entry.id + Number(reverse), reverse, prompt: reverse ? entry.en : entry.cs,
      promptSpeech: reverse ? (entry.reading ?? entry.en) : null,
      focus: reverse ? entry.english : entry.inflected,
      answer: reverse ? entry.czech : entry.english };
  });
}

export const vocabulary = edition.topics ? Object.keys(edition.topics) : ["verbs", "nouns", "adjectives", "phrasal", "prepositions"];
const present = ["be", "present"];
const topics = edition.topics ? vocabulary : [...vocabulary, ...present, "irregular"];

// Keep existing profile values. Other combinations use comma-separated topic IDs.
const combinations = {
  tense: present,
  wordsTense: [...vocabulary, ...present],
  wordsIrregular: [...vocabulary, "irregular"],
  grammar: [...present, "irregular"],
  random: topics,
};

export function selectedTopics(topic) {
  if (topic === "all") return vocabulary;
  if (!edition.topics && Object.hasOwn(combinations, topic)) return combinations[topic];
  const ids = String(topic).split(",");
  const selected = topics.filter(name => ids.includes(name));
  return selected.length ? selected : vocabulary;
}

export function topicKey(selection) {
  const ids = topics.filter(name => selection.includes(name));
  if (!ids.length) return null;
  const key = ids.join(",");
  if (key === vocabulary.join(",")) return "all";
  if (edition.topics) return key;
  return Object.keys(combinations).find(name => combinations[name].join(",") === key) ?? key;
}

export function areaChoice(words, tense, irregular) {
  if (words && tense) return irregular ? "random" : "wordsTense";
  if (words) return irregular ? "wordsIrregular" : "all";
  if (tense) return irregular ? "grammar" : "tense";
  return irregular ? "irregular" : null;
}

let library;
export function catalog() {
  return library ??= topics.map(topic => {
    const cards = lesson(topic, "en");
    if (cards[0].reverse !== undefined) cards.push(...lesson(topic, "cs"));
    for (const card of cards) {
      card.topic = topic;
      Object.assign(card, describe(card));
    }
    return { topic, cards };
  });
}

function pick(queue, recent, topic) {
  // Don't pull a second copy from the next deck just before a scheduled retry.
  const fresh = ({ card }) => !recent.some(prev => prev.id === card.id);
  const varied = ({ card }) => !recent.some(prev =>
    topic === "present" ? prev.base === card.base : prev.en && prev.en === card.en);
  if (topic === "present") {
    // Reserve room for common verbs even when the learner already knows them.
    // Otherwise all 32 low-weight have/has cards could pile up at the end.
    const remaining = new Map();
    for (const { card } of queue) remaining.set(card.base, (remaining.get(card.base) || 0) + 1);
    const urgent = [...remaining].filter(([base, count]) =>
      count > 1 && count * 8 >= queue.length && !recent.some(prev => prev.base === base));
    if (urgent.length) {
      const [base] = urgent.sort((a, b) => b[1] - a[1])[0];
      return queue.findIndex(item => item.card.base === base);
    }
  }
  const best = queue.findIndex(item => fresh(item) && varied(item) &&
    (!item.card.subject || item.card.subject !== recent.at(-1)?.subject));
  if (best >= 0) return best;
  const alternative = queue.findIndex(item => fresh(item) && varied(item));
  return alternative >= 0 ? alternative : Math.max(0, queue.findIndex(fresh));
}

function fullPicker(topic, direction, review, nextDirection) {
  let queue = [];
  const mix = direction === "mix" && (topic === "all" || vocabulary.includes(topic));
  return recent => {
    if (!queue.length) {
      const reverse = mix ? lesson(topic, "cs") : [];
      queue = lesson(topic, mix ? "en" : direction)
        .map((card, i) => {
          const weight = mix ? (3 * review.weight(card) + review.weight(reverse[i])) / 4 : review.weight(card);
          return { card, reverse: reverse[i], order: -Math.log(1 - Math.random()) / weight };
        })
        .sort((a, b) => a.order - b.order);
    }
    const item = queue.splice(pick(queue, recent, topic), 1)[0];
    const card = mix && nextDirection() === "cs" ? item.reverse : item.card;
    card.topic ??= topic;
    return Object.assign(card, describe(card));
  };
}

function picker(topic, direction, review, limit, nextDirection) {
  const cards = catalog().filter(g => topic === "all" ? g.cards[0].reverse !== undefined : g.topic === topic)
    .flatMap(g => g.cards);
  if (cards[0].reverse === undefined) return adaptivePicker(cards, review, limit);
  const select = reverse => adaptivePicker(cards.filter(c => c.reverse === reverse), review,
    direction === "mix" ? limit / 2 : limit);
  if (direction !== "mix") return select(direction === "cs");
  const en = select(false), cs = select(true);
  return recent => nextDirection() === "cs" ? cs(recent) : en(recent);
}

function* rounds(topic, direction, review, retryGap, limit, nextDirection) {
  const recent = [];
  const retries = new Map();
  const draw = limit ? picker(topic, direction, review, limit, nextDirection) : fullPicker(topic, direction, review, nextDirection);
  for (let turn = 0; ; turn++) {
    const retry = retries.get(turn);
    retries.delete(turn);
    const card = retry ?? draw(recent);
    recent.push(card);
    if (recent.length > (topic === "present" ? 6 : 4)) recent.shift();
    card.retry = Boolean(retry);
    const grade = yield card;
    if (!retry && grade === "missed") retries.set(turn + retryGap + 1, card);
  }
}

const focusTargetLimit = 30;

export function focusLength(mistakeCount) {
  if (!mistakeCount) return 0;
  const targets = Math.min(mistakeCount, focusTargetLimit);
  return Math.max(6, targets + Math.floor((targets - 1) / 3));
}

// Exact card IDs preserve the direction in which a word was missed.
export function* focusRound(topic, mistakes) {
  const targets = mistakes.slice(0, focusTargetLimit).map(item => item.card);
  if (!targets.length) return;
  const covered = new Set();
  const answers = new Set(targets.map(card => card.en || card.id));
  const others = lesson(topic, "mix").filter(card => !answers.has(card.en || card.id));
  const recent = [];
  const length = focusLength(mistakes.length);
  shuffle(others);
  for (let turn = 0; turn < length; turn++) {
    const available = c => !recent.some(prev => prev.id === c.id || (prev.en && prev.en === c.en));
    const varied = card => available(card) && (topic !== "present" || !recent.some(prev => prev.base === card.base));
    const remaining = targets.filter(card => !covered.has(card.id));
    const candidates = remaining.length ? remaining : targets;
    const target = candidates.find(varied) || candidates.find(available);
    const filler = others.find(varied) || others.find(available);
    const canUseFiller = length - turn > remaining.length;
    const card = (canUseFiller && (turn % 4 === 3 || !target) && filler) ||
      target || remaining[0] || filler || targets[0];
    const pool = card === filler ? others : targets;
    if (pool === targets) covered.add(card.id);
    pool.push(...pool.splice(pool.indexOf(card), 1));
    recent.push(card);
    if (recent.length > 3) recent.shift();
    const question = { ...card, topic, focused: true };
    yield Object.assign(question, describe(question));
  }
}

export function* practice(topic, direction, review, adaptive = Boolean(review.learning)) {
  const limit = adaptive ? activeLimit : 0;
  const nextDirection = mixedDirections();
  const selected = selectedTopics(topic);
  if (topic === "all" || selected.length === 1) {
    yield* rounds(topic === "all" ? topic : selected[0], direction, review, 4, limit, nextDirection);
    return;
  }
  const decks = selected.map(name => ({ cards: rounds(name, direction, review, 1, limit / selected.length, nextDirection) }));
  while (true) {
    for (const deck of shuffle(decks)) {
      deck.grade = yield deck.cards.next(deck.grade).value;
    }
  }
}
