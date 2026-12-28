import { vocabulary } from "./vocabulary.js";

export const edition = {
  title: "Japonština",
  storage: "japanese",
  language: "ja",
  preferredVoice: "ja-JP",
  voiceSample: "日本語を練習しましょう。",
  missingVoice: "Japonský hlas není dostupný",
  abbreviation: "JP",
  target: "japonštiny",
  answerLabel: "Japonsky",
  startingTopics: { basic: "basics,numbers" },
  topics: {
    basics: ["Úplné základy", "Základy"],
    numbers: ["Čísla", "Čísla"],
    time: ["Otázky a čas", "Otázky a čas"],
    travel: ["Doprava a orientace", "Doprava"],
    shopping: ["Nakupování", "Nákupy"],
    food: ["Jídlo a restaurace", "Jídlo"],
    hotel: ["Hotel a ubytování", "Hotel"],
    daily: ["Domácnost a běžný den", "Domácnost"],
    health: ["Zdraví", "Zdraví"],
    work: ["Práce a škola", "Práce a škola"],
  },
  starts: {
    auto: [12, "Odhadnout podle prvních odpovědí", "Prvních 12 samostatných odpovědí pomůže odhadnout obtížnost. Pak ji ladíme pro každou oblast zvlášť."],
    basic: [3, "Začít od úplných základů", "Pozdravy, čísla a první slovíčka, třeba こんにちは (dobrý den) a 水 (voda)."],
    daily: [13, "Procvičovat slovíčka kolem A2", "Zkusíme každodenní výrazy jako 乗り換え (přestup) a 大盛り (velká porce)."],
  },
  words(topic) {
    return vocabulary[topic].map(([id, spelling, reading, meaning, level, romanization]) => ({
      id, en: spelling, cs: meaning, english: spelling, czech: meaning, inflected: meaning, reading, romanization, level,
      cefr: level <= 6 ? "A1" : "A2",
    }));
  },
};
