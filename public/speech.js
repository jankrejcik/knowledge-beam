export function sentence(text) {
  return text[0].toUpperCase() + text.slice(1).replace(/\.$/, "") + ".";
}

export function answerSpeech(card) {
  if (card.reading) return card.reading;
  if (card.speech) return card.speech;
  const word = sentence(card.english || card.answer);
  const example = sentence(card.en);
  return word + " " + example;
}
