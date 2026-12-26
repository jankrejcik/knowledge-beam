// English phrase, Czech verb, object, dictionary form, optional focus without preposition.
const verbs = [
  ["avoid a collision", "vyhnout se", "srážce", "srážka"],
  ["launch a rocket", "vypustit", "raketu", "raketa"],
  ["detect movement", "zaznamenat", "pohyb", "pohyb"],
  ["repair a leak", "opravit", "netěsnost", "netěsnost"],
  ["gather evidence", "shromáždit", "důkazy", "důkazy"],
  ["predict a storm", "předpovědět", "bouři", "bouře"],
  ["escape danger", "uniknout", "nebezpečí", "nebezpečí"],
  ["reach the summit", "dosáhnout", "vrcholu", "vrchol"],
  ["explore a cave", "prozkoumat", "jeskyni", "jeskyně"],
  ["reduce speed", "snížit", "rychlost", "rychlost"],
  ["restore power", "obnovit", "dodávku elektřiny", "elektřina"],
  ["request permission", "vyžádat si", "povolení", "povolení"],
  ["prevent damage", "předejít", "škodám", "škoda"],
  ["measure distance", "změřit", "vzdálenost", "vzdálenost"],

  // School and friends
  ["ask a question", "položit", "otázku", "otázka"],
  ["know the answer", "znát", "odpověď", "odpověď"],
  ["borrow a pencil", "půjčit si", "tužku", "tužka"],
  ["read a book", "číst", "knihu", "kniha"],
  ["write a story", "napsat", "příběh", "příběh"],
  ["draw a picture", "nakreslit", "obrázek", "obrázek"],
  ["finish your homework", "dokončit", "domácí úkol", "domácí úkol"],
  ["solve a problem", "vyřešit", "problém", "problém"],
  ["learn a word", "naučit se", "slovo", "slovo"],
  ["help a friend", "pomoct", "kamarádovi", "kamarád"],
  ["tell a joke", "vyprávět", "vtip", "vtip"],
  ["keep a secret", "udržet", "tajemství", "tajemství"],

  // Everyday life
  ["open the window", "otevřít", "okno", "okno"],
  ["close the door", "zavřít", "dveře", "dveře"],
  ["clean your room", "uklidit", "pokoj", "pokoj"],
  ["wash your hands", "umýt si", "ruce", "ruce"],
  ["drink some water", "napít se", "vody", "voda"],
  ["eat breakfast", "sníst", "snídani", "snídaně"],
  ["make a sandwich", "připravit", "sendvič", "sendvič"],
  ["share a pizza", "rozdělit si", "pizzu", "pizza"],
  ["feed the dog", "nakrmit", "psa", "pes"],
  ["find your keys", "najít", "klíče", "klíče"],
  ["charge your phone", "nabít", "telefon", "telefon"],
  ["send a message", "poslat", "zprávu", "zpráva"],
  ["take a photo", "pořídit", "fotku", "fotka"],
  ["watch a movie", "sledovat", "film", "film"],

  // Games, sports and adventures
  ["join a team", "přidat se", "k týmu", "tým", "týmu"],
  ["win a race", "vyhrát", "závod", "závod"],
  ["throw the ball", "hodit", "míč", "míč"],
  ["score a goal", "vstřelit", "gól", "gól"],
  ["ride a bike", "jet", "na kole", "kolo", "kole"],
  ["wear a helmet", "nosit", "helmu", "helma"],
  ["catch the bus", "stihnout", "autobus", "autobus"],
  ["buy a ticket", "koupit", "jízdenku", "jízdenka"],
  ["pack a backpack", "sbalit si", "batoh", "batoh"],
  ["cross the street", "přejít", "ulici", "ulice"],
  ["follow the guide", "následovat", "průvodce", "průvodce"],
  ["build a castle", "postavit", "hrad", "hrad"],
  ["unlock a level", "odemknout", "úroveň", "úroveň"],
  ["save the game", "uložit", "hru", "hra"],
  ["choose a character", "vybrat si", "postavu", "postava"],
  ["defeat the dragon", "porazit", "draka", "drak"],

  // Plans, messages and school
  ["invite a classmate", "pozvat", "spolužáka", "spolužák"],
  ["organize a party", "uspořádat", "oslavu", "oslava"],
  ["wrap a present", "zabalit", "dárek", "dárek"],
  ["count the candles", "spočítat", "svíčky", "svíčky"],
  ["remember the date", "pamatovat si", "datum", "datum"],
  ["forget your umbrella", "zapomenout", "deštník", "deštník"],
  ["explain the rules", "vysvětlit", "pravidla", "pravidla"],
  ["spot a mistake", "všimnout si", "chyby", "chyba"],
  ["guess the number", "uhodnout", "číslo", "číslo"],
  ["repeat the sentence", "zopakovat", "větu", "věta"],
  ["translate a song", "přeložit", "písničku", "písnička"],
  ["record a podcast", "nahrát", "podcast", "podcast"],
  ["delete a file", "smazat", "soubor", "soubor"],
  ["mute the microphone", "ztlumit", "mikrofon", "mikrofon"],

  // Outdoors and at home
  ["fold the map", "složit", "mapu", "mapa"],
  ["climb a tree", "vylézt", "na strom", "strom", "strom"],
  ["hide the treasure", "schovat", "poklad", "poklad"],
  ["dig a hole", "vykopat", "díru", "díra"],
  ["light a fire", "rozdělat", "oheň", "oheň"],
  ["roast a sausage", "opéct", "buřt", "buřt"],
  ["peel a potato", "oloupat", "bramboru", "brambora"],
  ["pour the juice", "nalít", "džus", "džus"],
  ["bake a cake", "upéct", "dort", "dort"],
  ["water the plants", "zalít", "rostliny", "rostliny"],
  ["train a horse", "vycvičit", "koně", "kůň"],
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
  ["a kind teacher", "laskavý", "laskavý učitel"],
  ["a new school", "nový", "nová škola"],
  ["a difficult test", "obtížný", "obtížný test"],
  ["an easy trick", "snadný", "snadný trik"],
  ["a funny video", "vtipný", "vtipné video"],
  ["a loud noise", "hlasitý", "hlasitý zvuk"],
  ["a quiet place", "klidný", "klidné místo"],
  ["a busy road", "rušný", "rušná silnice"],
  ["a safe path", "bezpečný", "bezpečná cesta"],
  ["a long trip", "dlouhý", "dlouhý výlet"],
  ["a fast train", "rychlý", "rychlý vlak"],
  ["a heavy bag", "těžký", "těžká taška"],
  ["an empty bottle", "prázdný", "prázdná láhev"],
  ["a cold drink", "studený", "studený nápoj"],
  ["a hot shower", "horký", "horká sprcha"],
  ["a hungry cat", "hladový", "hladová kočka"],
  ["a lost puppy", "ztracený", "ztracené štěně"],
  ["a broken screen", "rozbitý", "rozbitá obrazovka"],
  ["the wrong password", "špatný", "špatné heslo"],
  ["a brave hero", "statečný", "statečný hrdina"],
  ["a secret tunnel", "tajný", "tajný tunel"],
  ["a messy desk", "neuklizený", "neuklizený stůl"],
  ["a useful tip", "užitečný", "užitečný tip"],
  ["a strange smell", "podivný", "podivný zápach"],
  ["a friendly neighbor", "přátelský", "přátelský soused"],
  ["a crowded beach", "přeplněný", "přeplněná pláž"],
  ["a slippery floor", "kluzký", "kluzká podlaha"],
  ["a deep forest", "hluboký", "hluboký les"],
  ["a scary dream", "strašidelný", "strašidelný sen"],
  ["a tiny robot", "malinký", "malinký robot"],
  ["a lucky winner", "šťastný", "šťastný výherce"],
];

// Extra noun practice reuses familiar verbs without adding duplicate verb cards.
const nouns = [
  ["read a comic", "číst komiks", "komiks", "komiks"],
  ["open a drawer", "otevřít zásuvku", "zásuvka", "zásuvku"],
  ["close the gate", "zavřít bránu", "brána", "bránu"],
  ["find a shortcut", "najít zkratku", "zkratka", "zkratku"],
  ["cross the bridge", "přejít most", "most", "most"],
  ["catch a butterfly", "chytit motýla", "motýl", "motýla"],
  ["wear a costume", "obléct si kostým", "kostým", "kostým"],
  ["choose a nickname", "vybrat si přezdívku", "přezdívka", "přezdívku"],
  ["unlock a chest", "odemknout truhlu", "truhla", "truhlu"],
  ["build a shelter", "postavit přístřešek", "přístřešek", "přístřešek"],
  ["win a prize", "vyhrát cenu", "cena", "cenu"],
  ["solve a riddle", "vyřešit hádanku", "hádanka", "hádanku"],
  ["send a postcard", "poslat pohlednici", "pohlednice", "pohlednici"],
  ["charge the battery", "nabít baterii", "baterie", "baterii"],
  ["share a blanket", "dělit se o deku", "deka", "deku"],
];

const sentences = [
  ["I _ happy.", "am"], ["The engines _ ready.", "are"], ["My ship _ here.", "is"],
  ["You _ in charge.", "are"], ["I _ curious.", "am"], ["This planet _ huge.", "is"],
  ["We _ almost there.", "are"], ["She _ a pilot.", "is"], ["I _ on board.", "am"],
  ["The lights _ on.", "are"], ["It _ dark outside.", "is"], ["I _ awake.", "am"],
  ["They _ lost.", "are"], ["He _ in orbit.", "is"], ["I _ out of fuel.", "am"],
];

export function vocabulary(topic) {
  const entries = [];
  for (const [en, verb, object, noun, nounFocus = object] of verbs) {
    const cs = verb + " " + object;
    if (topic === "verbs") entries.push({ en, cs, english: en.split(" ")[0], czech: verb, inflected: verb });
    if (topic === "nouns") entries.push({ en, cs, english: en.split(" ").at(-1), czech: noun, inflected: nounFocus });
  }
  for (const [en, adjective, cs] of adjectives) {
    const [inflected, noun] = cs.split(" ");
    const [, modifier, subject] = en.split(" ");
    if (topic === "adjectives") entries.push({ en, cs, english: modifier, czech: adjective, inflected });
    if (topic === "nouns") entries.push({ en, cs, english: subject, czech: noun, inflected: noun });
  }
  if (topic === "nouns") {
    for (const [en, cs, czech, inflected] of nouns) {
      entries.push({ en, cs, english: en.split(" ").at(-1), czech, inflected });
    }
  }
  return entries;
}

// These translations depend on the surrounding words, e.g. "catch the bus".
const contextRequired = new Set([
  "power", "ask", "keep", "make", "take", "catch", "follow", "save", "ride",
  "score", "ticket", "character", "reach", "watch", "tell", "charge", "join",
  "date", "present", "light", "record", "guide", "chest", "prize", "tip",
  "spot", "train", "sausage", "water", "draw", "fold", "mute",
]);

export function questions(topic, direction) {
  if (topic === "be") return sentences.map(([prompt, answer]) => ({ prompt, answer }));
  const reverse = direction === "cs-en";
  return vocabulary(topic).map(({ en, cs, english, czech, inflected }) => {
    const standalone = topic !== "adjectives" && !contextRequired.has(english) && Math.random() < 0.25;
    const source = reverse ? czech : english;
    const answer = reverse ? english : czech;
    const phrase = reverse ? cs : en;
    const focus = reverse ? inflected : english;
    return {
      prompt: standalone ? source : phrase,
      focus: standalone ? source : focus,
      answer,
      solution: source + " → " + answer,
    };
  });
}
