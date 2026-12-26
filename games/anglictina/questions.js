// The first word of each verb phrase and the adjective after the article are the targets.
const verbs = [
  ["avoid a collision", "vyhnout se", "srážce"],
  ["launch a rocket", "vypustit", "raketu"],
  ["detect movement", "zaznamenat", "pohyb"],
  ["repair a leak", "opravit", "netěsnost"],
  ["gather evidence", "shromáždit", "důkazy"],
  ["predict a storm", "předpovědět", "bouři"],
  ["escape danger", "uniknout", "nebezpečí"],
  ["reach the summit", "dosáhnout", "vrcholu"],
  ["explore a cave", "prozkoumat", "jeskyni"],
  ["reduce speed", "snížit", "rychlost"],
  ["restore power", "obnovit", "dodávku elektřiny"],
  ["request permission", "vyžádat si", "povolení"],
  ["prevent damage", "předejít", "škodám"],
  ["measure distance", "změřit", "vzdálenost"],
];

// Keep the dictionary form for Czech answers, but inflect Czech prompts naturally.
const adjectives = [
  ["a faint signal", "slabý", "slabý signál"],
  ["a reliable source", "spolehlivý", "spolehlivý zdroj"],
  ["a narrow gap", "úzký", "úzká mezera"],
  ["a sudden change", "náhlý", "náhlá změna"],
  ["a remote island", "odlehlý", "odlehlý ostrov"],
  ["a steep slope", "strmý", "strmý svah"],
  ["a fragile shell", "křehký", "křehká skořápka"],
  ["a crucial step", "zásadní", "zásadní krok"],
  ["a steady pace", "stálý", "stálé tempo"],
  ["a vast desert", "rozlehlý", "rozlehlá poušť"],
  ["a rough surface", "drsný", "drsný povrch"],
  ["a shallow lake", "mělký", "mělké jezero"],
  ["a hidden threat", "skrytý", "skrytá hrozba"],
  ["a rare discovery", "vzácný", "vzácný objev"],
];

const sentences = [
  ["I _ happy.", "am"], ["The engines _ ready.", "are"], ["My ship _ here.", "is"],
  ["You _ in charge.", "are"], ["I _ curious.", "am"], ["This planet _ huge.", "is"],
  ["We _ almost there.", "are"], ["She _ a pilot.", "is"], ["I _ on board.", "am"],
  ["The lights _ on.", "are"], ["It _ dark outside.", "is"], ["I _ awake.", "am"],
  ["They _ lost.", "are"], ["He _ in orbit.", "is"], ["I _ out of fuel.", "am"],
];

export function questions(topic, direction) {
  if (topic === "be") return sentences.map(([prompt, answer]) => ({ prompt, answer }));
  const isVerb = topic === "verbs";
  const words = isVerb ? verbs : adjectives;
  return words.map(([english, czechWord, context]) => {
    const englishWord = english.split(" ")[isVerb ? 0 : 1];
    const czech = isVerb ? czechWord + " " + context : context;
    if (direction === "cs-en") {
      const focus = isVerb ? czechWord : czech.split(" ")[0];
      return { prompt: czech, focus, answer: englishWord, solution: focus + " → " + englishWord };
    }
    return { prompt: english, focus: englishWord, answer: czechWord, solution: englishWord + " → " + czechWord };
  });
}
