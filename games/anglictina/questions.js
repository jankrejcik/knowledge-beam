// ID, English phrase, Czech verb, object, dictionary form, optional focus without preposition.
// Permanent first card ID per row (4 slots). Never renumber or reuse.
const verbs = [
  [0, "avoid a collision", "vyhnout se", "srážce", "srážka"],
  [4, "launch a rocket", "vypustit", "raketu", "raketa"],
  [8, "detect movement", "zaznamenat", "pohyb", "pohyb"],
  [12, "repair a leak", "opravit", "netěsnost", "netěsnost"],
  [16, "gather evidence", "shromáždit", "důkazy", "důkazy"],
  [20, "predict a storm", "předpovědět", "bouři", "bouře"],
  [24, "escape danger", "uniknout", "nebezpečí", "nebezpečí"],
  [28, "reach the summit", "dosáhnout", "vrcholu", "vrchol"],
  [32, "explore a cave", "prozkoumat", "jeskyni", "jeskyně"],
  [36, "reduce speed", "snížit", "rychlost", "rychlost"],
  [40, "restore power", "obnovit", "dodávku elektřiny", "elektřina"],
  [44, "request permission", "vyžádat si", "povolení", "povolení"],
  [48, "prevent damage", "předejít", "škodám", "škoda"],
  [52, "measure distance", "změřit", "vzdálenost", "vzdálenost"],

  // School and friends
  [56, "ask a question", "položit", "otázku", "otázka"],
  [60, "know the answer", "znát", "odpověď", "odpověď"],
  [64, "borrow a pencil", "půjčit si", "tužku", "tužka"],
  [68, "read a book", "číst", "knihu", "kniha"],
  [72, "write a story", "napsat", "příběh", "příběh"],
  [76, "draw a picture", "nakreslit", "obrázek", "obrázek"],
  [80, "finish your homework", "dokončit", "domácí úkol", "domácí úkol"],
  [84, "solve a problem", "vyřešit", "problém", "problém"],
  [88, "learn a word", "naučit se", "slovo", "slovo"],
  [92, "help a friend", "pomoct", "kamarádovi", "kamarád"],
  [96, "tell a joke", "vyprávět", "vtip", "vtip"],
  [100, "keep a secret", "udržet", "tajemství", "tajemství"],

  // Everyday life
  [104, "open the window", "otevřít", "okno", "okno"],
  [108, "close the door", "zavřít", "dveře", "dveře"],
  [112, "clean your room", "uklidit", "pokoj", "pokoj"],
  [116, "wash your hands", "umýt si", "ruce", "ruce"],
  [120, "drink some water", "napít se", "vody", "voda"],
  [124, "eat breakfast", "sníst", "snídani", "snídaně"],
  [128, "make a sandwich", "připravit", "sendvič", "sendvič"],
  [132, "share a pizza", "rozdělit si", "pizzu", "pizza"],
  [136, "feed the dog", "nakrmit", "psa", "pes"],
  [140, "find your keys", "najít", "klíče", "klíče"],
  [144, "charge your phone", "nabít", "telefon", "telefon"],
  [148, "send a message", "poslat", "zprávu", "zpráva"],
  [152, "take a photo", "pořídit", "fotku", "fotka"],
  [156, "watch a movie", "sledovat", "film", "film"],

  // Games, sports and adventures
  [160, "join a team", "přidat se", "k týmu", "tým", "týmu"],
  [164, "win a race", "vyhrát", "závod", "závod"],
  [168, "throw the ball", "hodit", "míč", "míč"],
  [172, "score a goal", "vstřelit", "gól", "gól"],
  [176, "ride a bike", "jet", "na kole", "kolo", "kole"],
  [180, "wear a helmet", "nosit", "helmu", "helma"],
  [184, "catch the bus", "stihnout", "autobus", "autobus"],
  [188, "buy a ticket", "koupit", "jízdenku", "jízdenka"],
  [192, "pack a backpack", "sbalit si", "batoh", "batoh"],
  [196, "cross the street", "přejít", "ulici", "ulice"],
  [200, "follow the guide", "následovat", "průvodce", "průvodce"],
  [204, "build a castle", "postavit", "hrad", "hrad"],
  [208, "unlock a level", "odemknout", "úroveň", "úroveň"],
  [212, "save the game", "uložit", "hru", "hra"],
  [216, "choose a character", "vybrat si", "postavu", "postava"],
  [220, "defeat the dragon", "porazit", "draka", "drak"],

  // Plans, messages and school
  [224, "invite a classmate", "pozvat", "spolužáka", "spolužák"],
  [228, "organize a party", "uspořádat", "oslavu", "oslava"],
  [232, "wrap a present", "zabalit", "dárek", "dárek"],
  [236, "count the candles", "spočítat", "svíčky", "svíčky"],
  [240, "remember the date", "pamatovat si", "datum", "datum"],
  [244, "forget your umbrella", "zapomenout", "deštník", "deštník"],
  [248, "explain the rules", "vysvětlit", "pravidla", "pravidla"],
  [252, "spot a mistake", "všimnout si", "chyby", "chyba"],
  [256, "guess the number", "uhodnout", "číslo", "číslo"],
  [260, "repeat the sentence", "zopakovat", "větu", "věta"],
  [264, "translate a song", "přeložit", "písničku", "písnička"],
  [268, "record a podcast", "nahrát", "podcast", "podcast"],
  [272, "delete a file", "smazat", "soubor", "soubor"],
  [276, "mute the microphone", "ztlumit", "mikrofon", "mikrofon"],

  // Outdoors and at home
  [280, "fold the map", "složit", "mapu", "mapa"],
  [284, "climb a tree", "vylézt", "na strom", "strom", "strom"],
  [288, "hide the treasure", "schovat", "poklad", "poklad"],
  [292, "dig a hole", "vykopat", "díru", "díra"],
  [296, "light a fire", "rozdělat", "oheň", "oheň"],
  [300, "roast a sausage", "opéct", "buřt", "buřt"],
  [304, "peel a potato", "oloupat", "bramboru", "brambora"],
  [308, "pour the juice", "nalít", "džus", "džus"],
  [312, "bake a cake", "upéct", "dort", "dort"],
  [316, "water the plants", "zalít", "rostliny", "rostliny"],
  [320, "train a horse", "vycvičit", "koně", "kůň"],
];

// Keep the dictionary form for Czech answers, but inflect Czech prompts naturally.
// Permanent first card ID per row (4 slots). Never renumber or reuse.
const adjectives = [
  [324, "a faint signal", "slabý", "slabý signál"],
  [328, "a reliable source", "spolehlivý", "spolehlivý zdroj"],
  [332, "a narrow gap", "úzký", "úzká mezera"],
  [336, "a sudden change", "náhlý", "náhlá změna"],
  [340, "a remote island", "odlehlý", "odlehlý ostrov"],
  [344, "a steep slope", "strmý", "strmý svah"],
  [348, "a fragile shell", "křehký", "křehká skořápka"],
  [352, "a crucial step", "zásadní", "zásadní krok"],
  [356, "a steady pace", "stálý", "stálé tempo"],
  [360, "a vast desert", "rozlehlý", "rozlehlá poušť"],
  [364, "a rough surface", "drsný", "drsný povrch"],
  [368, "a shallow lake", "mělký", "mělké jezero"],
  [372, "a hidden threat", "skrytý", "skrytá hrozba"],
  [376, "a rare discovery", "vzácný", "vzácný objev"],
  [380, "a kind teacher", "laskavý", "laskavý učitel"],
  [384, "a new school", "nový", "nová škola"],
  [388, "a difficult test", "obtížný", "obtížný test"],
  [392, "an easy trick", "snadný", "snadný trik"],
  [396, "a funny video", "vtipný", "vtipné video"],
  [400, "a loud noise", "hlasitý", "hlasitý zvuk"],
  [404, "a quiet place", "klidný", "klidné místo"],
  [408, "a busy road", "rušný", "rušná silnice"],
  [412, "a safe path", "bezpečný", "bezpečná cesta"],
  [416, "a long trip", "dlouhý", "dlouhý výlet"],
  [420, "a fast train", "rychlý", "rychlý vlak"],
  [424, "a heavy bag", "těžký", "těžká taška"],
  [428, "an empty bottle", "prázdný", "prázdná láhev"],
  [432, "a cold drink", "studený", "studený nápoj"],
  [436, "a hot shower", "horký", "horká sprcha"],
  [440, "a hungry cat", "hladový", "hladová kočka"],
  [444, "a lost puppy", "ztracený", "ztracené štěně"],
  [448, "a broken screen", "rozbitý", "rozbitá obrazovka"],
  [452, "the wrong password", "špatný", "špatné heslo"],
  [456, "a brave hero", "statečný", "statečný hrdina"],
  [460, "a secret tunnel", "tajný", "tajný tunel"],
  [464, "a messy desk", "neuklizený", "neuklizený stůl"],
  [468, "a useful tip", "užitečný", "užitečný tip"],
  [472, "a strange smell", "podivný", "podivný zápach"],
  [476, "a friendly neighbor", "přátelský", "přátelský soused"],
  [480, "a crowded beach", "přeplněný", "přeplněná pláž"],
  [484, "a slippery floor", "kluzký", "kluzká podlaha"],
  [488, "a deep forest", "hluboký", "hluboký les"],
  [492, "a scary dream", "strašidelný", "strašidelný sen"],
  [496, "a tiny robot", "malinký", "malinký robot"],
  [500, "a lucky winner", "šťastný", "šťastný výherce"],
];

// Extra noun practice reuses familiar verbs without adding duplicate verb cards.
// Permanent first card ID per row (2 slots). Never renumber or reuse.
const nouns = [
  [504, "read a comic", "číst komiks", "komiks", "komiks"],
  [506, "open a drawer", "otevřít zásuvku", "zásuvka", "zásuvku"],
  [508, "close the gate", "zavřít bránu", "brána", "bránu"],
  [510, "find a shortcut", "najít zkratku", "zkratka", "zkratku"],
  [512, "cross the bridge", "přejít most", "most", "most"],
  [514, "catch a butterfly", "chytit motýla", "motýl", "motýla"],
  [516, "wear a costume", "mít na sobě kostým", "kostým", "kostým"],
  [518, "choose a nickname", "vybrat si přezdívku", "přezdívka", "přezdívku"],
  [520, "unlock a chest", "odemknout truhlu", "truhla", "truhlu"],
  [522, "build a shelter", "postavit přístřešek", "přístřešek", "přístřešek"],
  [524, "win a prize", "vyhrát cenu", "cena", "cenu"],
  [526, "solve a riddle", "vyřešit hádanku", "hádanka", "hádanku"],
  [528, "send a postcard", "poslat pohlednici", "pohlednice", "pohlednici"],
  [530, "charge the battery", "nabít baterii", "baterie", "baterii"],
  [532, "share a blanket", "dělit se o deku", "deka", "deku"],
];

// Permanent first card ID per row (1 slot). Never renumber or reuse.
const sentences = [
  [534, "I _ happy.", "am"], [535, "The engines _ ready.", "are"], [536, "My ship _ here.", "is"],
  [537, "You _ in charge.", "are"], [538, "I _ curious.", "am"], [539, "This planet _ huge.", "is"],
  [540, "We _ almost there.", "are"], [541, "She _ a pilot.", "is"], [542, "I _ on board.", "am"],
  [543, "The lights _ on.", "are"], [544, "It _ dark outside.", "is"], [545, "I _ awake.", "am"],
  [546, "They _ lost.", "are"], [547, "He _ in orbit.", "is"], [548, "I _ out of fuel.", "am"],
];

// The verb on its own can have a different Czech equivalent from the idiom.
const meanings = {
  ask: "zeptat se", keep: "udržet, uchovat", make: "udělat, vyrobit",
  take: "vzít", catch: "chytit, stihnout", ride: "jet na kole či na koni",
  wear: "mít na sobě", score: "skórovat", light: "zapálit",
  spot: "všimnout si", mute: "vypnout zvuk", share: "sdílet, rozdělit si",
};

export function vocabulary(topic) {
  const entries = [];
  for (const [id, en, verb, object, noun, nounFocus = object] of verbs) {
    const cs = verb + " " + object;
    const english = en.split(" ")[0];
    if (topic === "verbs") entries.push({ id, en, cs, english, czech: meanings[english] ?? verb, inflected: verb });
    if (topic === "nouns") entries.push({ id: id + 2, en, cs, english: en.split(" ").at(-1), czech: noun, inflected: nounFocus });
  }
  for (const [id, en, adjective, cs] of adjectives) {
    const [inflected, noun] = cs.split(" ");
    const [, modifier, subject] = en.split(" ");
    if (topic === "adjectives") entries.push({ id, en, cs, english: modifier, czech: adjective, inflected });
    if (topic === "nouns") entries.push({ id: id + 2, en, cs, english: subject, czech: noun, inflected: noun });
  }
  if (topic === "nouns") {
    for (const [id, en, cs, czech, inflected] of nouns) {
      entries.push({ id, en, cs, english: en.split(" ").at(-1), czech, inflected });
    }
  }
  return entries;
}

// These translations depend on the surrounding words, e.g. "catch the bus".
const contextRequired = new Set([
  "power", "ask", "keep", "make", "take", "catch", "follow", "save", "ride",
  "score", "ticket", "character", "reach", "watch", "tell", "charge", "join",
  "date", "present", "light", "record", "guide", "chest", "prize", "tip",
  "spot", "train", "sausage", "water", "draw", "fold", "mute", "wear", "share",
]);

export function questions(topic, direction) {
  if (topic === "be") return sentences.map(([id, prompt, answer]) => ({ id, prompt, answer }));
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
