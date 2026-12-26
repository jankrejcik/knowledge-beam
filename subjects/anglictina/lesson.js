import { vocabulary, questions } from "../../games/anglictina/questions.js";

// Base form, past simple, past participle, Czech meaning (British English).
const irregular = [
  ["Be", "Was / Were", "Been", "Být"],
  ["Become", "Became", "Become", "Stát se"],
  ["Begin", "Began", "Begun", "Začít"],
  ["Bend", "Bent", "Bent", "Ohnout"],
  ["Bite", "Bit", "Bitten", "Kousnout"],
  ["Blow", "Blew", "Blown", "Foukat"],
  ["Break", "Broke", "Broken", "Rozbít"],
  ["Bring", "Brought", "Brought", "Přinést"],
  ["Build", "Built", "Built", "Stavět"],
  ["Buy", "Bought", "Bought", "Koupit"],
  ["Catch", "Caught", "Caught", "Chytit"],
  ["Choose", "Chose", "Chosen", "Vybrat"],
  ["Come", "Came", "Come", "Přijít"],
  ["Cost", "Cost", "Cost", "Stát (o ceně)"],
  ["Cut", "Cut", "Cut", "Řezat"],
  ["Dig", "Dug", "Dug", "Kopat"],
  ["Do", "Did", "Done", "Dělat"],
  ["Draw", "Drew", "Drawn", "Kreslit"],
  ["Drink", "Drank", "Drunk", "Pít"],
  ["Drive", "Drove", "Driven", "Řídit"],
  ["Eat", "Ate", "Eaten", "Jíst"],
  ["Fall", "Fell", "Fallen", "Spadnout"],
  ["Feed", "Fed", "Fed", "Krmit"],
  ["Feel", "Felt", "Felt", "Cítit"],
  ["Fight", "Fought", "Fought", "Bojovat"],
  ["Find", "Found", "Found", "Najít"],
  ["Fly", "Flew", "Flown", "Létat"],
  ["Forget", "Forgot", "Forgotten", "Zapomenout"],
  ["Forgive", "Forgave", "Forgiven", "Odpustit"],
  ["Freeze", "Froze", "Frozen", "Zmrznout"],
  ["Get", "Got", "Got", "Dostat"],
  ["Give", "Gave", "Given", "Dát"],
  ["Go", "Went", "Gone", "Jít"],
  ["Grow", "Grew", "Grown", "Růst"],
  ["Have", "Had", "Had", "Mít"],
  ["Hear", "Heard", "Heard", "Slyšet"],
  ["Hide", "Hid", "Hidden", "Schovat"],
  ["Hit", "Hit", "Hit", "Udeřit"],
  ["Hold", "Held", "Held", "Držet"],
  ["Hurt", "Hurt", "Hurt", "Ublížit"],
  ["Keep", "Kept", "Kept", "Ponechat si"],
  ["Know", "Knew", "Known", "Vědět, znát"],
  ["Learn", "Learnt", "Learnt", "Učit se"],
  ["Leave", "Left", "Left", "Odejít"],
  ["Lend", "Lent", "Lent", "Půjčit někomu"],
  ["Let", "Let", "Let", "Dovolit"],
  ["Lie", "Lay", "Lain", "Ležet"],
  ["Light", "Lit", "Lit", "Zapálit"],
  ["Lose", "Lost", "Lost", "Ztratit"],
  ["Make", "Made", "Made", "Vyrobit"],
  ["Mean", "Meant", "Meant", "Znamenat"],
  ["Meet", "Met", "Met", "Potkat"],
  ["Pay", "Paid", "Paid", "Platit"],
  ["Put", "Put", "Put", "Položit"],
  ["Read", "Read", "Read", "Číst"],
  ["Ride", "Rode", "Ridden", "Jet na kole nebo na koni"],
  ["Ring", "Rang", "Rung", "Zvonit"],
  ["Rise", "Rose", "Risen", "Stoupat"],
  ["Run", "Ran", "Run", "Běžet"],
  ["Say", "Said", "Said", "Říct"],
  ["See", "Saw", "Seen", "Vidět"],
  ["Sell", "Sold", "Sold", "Prodat"],
  ["Send", "Sent", "Sent", "Poslat"],
  ["Shake", "Shook", "Shaken", "Třást"],
  ["Shine", "Shone", "Shone", "Svítit"],
  ["Shoot", "Shot", "Shot", "Střílet"],
  ["Show", "Showed", "Shown", "Ukázat"],
  ["Shut", "Shut", "Shut", "Zavřít"],
  ["Sing", "Sang", "Sung", "Zpívat"],
  ["Sit", "Sat", "Sat", "Sedět"],
  ["Sleep", "Slept", "Slept", "Spát"],
  ["Speak", "Spoke", "Spoken", "Mluvit"],
  ["Spend", "Spent", "Spent", "Utratit, strávit čas"],
  ["Stand", "Stood", "Stood", "Stát na nohou"],
  ["Steal", "Stole", "Stolen", "Ukrást"],
  ["Swim", "Swam", "Swum", "Plavat"],
  ["Take", "Took", "Taken", "Vzít"],
  ["Teach", "Taught", "Taught", "Učit někoho"],
  ["Tear", "Tore", "Torn", "Roztrhnout"],
  ["Tell", "Told", "Told", "Vyprávět"],
  ["Think", "Thought", "Thought", "Myslet"],
  ["Throw", "Threw", "Thrown", "Hodit"],
  ["Understand", "Understood", "Understood", "Rozumět"],
  ["Wake", "Woke", "Woken", "Probudit se"],
  ["Wear", "Wore", "Worn", "Nosit na sobě"],
  ["Win", "Won", "Won", "Vyhrát"],
  ["Write", "Wrote", "Written", "Psát"],
];

const patterns = [
  ["have", "has", "a bike"], ["have", "has", "time"],
  ["have", "has", "a question"], ["have", "has", "a dog"],
  ["play", "plays", "tennis"], ["read", "reads", "every day"],
  ["watch", "watches", "TV"], ["study", "studies", "English"],
  ["go", "goes", "to school"], ["do", "does", "the dishes"],
  ["like", "likes", "music"], ["wash", "washes", "the car"],
];

function grammar(topic) {
  if (topic === "be") {
    return questions("be").map(({ prompt, answer }) => ({
      prompt, answer, base: "be", en: prompt.replace("_", answer),
      rule: "I am · he / she / it is · you / we / they are",
    }));
  }
  const cards = [];
  for (const [base, third, rest] of patterns) {
    if ((topic === "have") !== (base === "have")) continue;
    for (const subject of ["I", "You", "We", "They", "He", "She", "Tom", "My sister"]) {
      const single = ["He", "She", "Tom", "My sister"].includes(subject);
      const answer = single ? third : base;
      const prompt = subject + " _ " + rest + ".";
      cards.push({ prompt, answer, base, en: prompt.replace("_", answer),
        rule: `He / she / it → ${third} · I / you / we / they → ${base}` });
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

export function lesson(topic, direction) {
  if (topic === "random") {
    const topics = ["verbs", "nouns", "adjectives", "be", "have", "present", "irregular"];
    const decks = topics.map(name => lesson(name, direction));
    const rounds = Math.max(...decks.map(deck => deck.length));
    const cards = [];
    for (let round = 0; round < rounds; round++) {
      const batch = topics.map((name, i) => {
        if (!decks[i].length) decks[i] = lesson(name, direction);
        return decks[i].shift();
      });
      cards.push(...shuffle(batch));
    }
    return cards;
  }
  if (topic === "irregular") {
    return shuffle(irregular.map(([base, past, participle, cs]) => ({
      base, cs, forms: [base, past, participle],
      // Isolated "read" needs a pronunciation hint for speech synthesis.
      promptSpeech: base === "Read" ? "Reed" : base,
      speech: base === "Read" ? "Reed. Red. Red." : `${base}. ${past.replace(" / ", ", ")}. ${participle}.`,
    })));
  }
  if (["be", "have", "present"].includes(topic)) return shuffle(grammar(topic));
  const topics = topic === "all" ? ["verbs", "nouns", "adjectives"] : [topic];
  const entries = shuffle(topics.flatMap(vocabulary));
  let directions = [];
  return entries.map(entry => {
    if (!directions.length) directions = shuffle(["en", "en", "en", "cs", "cs"]);
    const reverse = (direction === "mix" ? directions.pop() : direction) === "cs";
    return { ...entry, reverse, prompt: reverse ? entry.en : entry.cs,
      promptSpeech: reverse ? entry.en : null,
      focus: reverse ? entry.english : entry.inflected,
      answer: reverse ? entry.czech : entry.english };
  });
}
