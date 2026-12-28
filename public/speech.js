export function sentence(text) {
  return text[0].toUpperCase() + text.slice(1).replace(/\.$/, "") + ".";
}

export function answerSpeech(card) {
  if (card.speech) return card.speech;
  const word = sentence(card.english || card.answer);
  const example = sentence(card.en);
  // Separate utterances keep voices from contracting the verb being practised.
  if (card.base === "be" && /^(I|You|He|She|It|We|They) (am|is|are) /.test(example)) {
    const split = example.indexOf(" ");
    return [word + " " + example.slice(0, split), example.slice(split + 1)];
  }
  return word + " " + example;
}
