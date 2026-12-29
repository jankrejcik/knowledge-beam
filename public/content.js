import { flyers } from "./flyers.js";
import { phrasal } from "./phrasal.js";
import { preliminary } from "./preliminary.js";
import { starters, movers } from "./starters-movers.js";
import { practical } from "./practical.js";
import { prepositions } from "./prepositions.js";
import { upperIntermediate } from "./advanced.js";
import { generalVocabulary } from "./general-vocabulary.js";

export const vocabularySources = [
  [flyers, "A2"],
  [{ phrasal }],
  [preliminary, "B1"],
  [starters, "Pre A1"],
  [movers, "A1"],
  [practical],
  [{ prepositions }],
  [upperIntermediate, "B2", "estimate"],
  ...generalVocabulary,
];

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
  [80, "finish the homework", "dokončit", "domácí úkol", "domácí úkol"],
  [84, "solve a problem", "vyřešit", "problém", "problém"],
  [88, "learn a word", "naučit se", "slovo", "slovo"],
  [92, "help a friend", "pomoct", "kamarádovi", "kamarád"],
  [96, "tell a joke", "vyprávět", "vtip", "vtip"],
  [100, "keep a secret", "udržet", "tajemství", "tajemství"],

  // Everyday life
  [104, "open the window", "otevřít", "okno", "okno"],
  [108, "close the door", "zavřít", "dveře", "dveře"],
  [112, "clean the room", "uklidit", "pokoj", "pokoj"],
  [116, "wash your hands", "umýt si", "ruce", "ruce"],
  [120, "drink some water", "napít se", "vody", "voda"],
  [124, "eat breakfast", "sníst", "snídani", "snídaně"],
  [128, "make a sandwich", "připravit", "sendvič", "sendvič"],
  [132, "share a pizza", "rozdělit si", "pizzu", "pizza"],
  [136, "feed the dog", "nakrmit", "psa", "pes"],
  [140, "find the keys", "najít", "klíče", "klíče"],
  [144, "charge the phone", "nabít", "telefon", "telefon"],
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
  [244, "forget the umbrella", "zapomenout", "deštník", "deštník"],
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
export const beSentences = [
  [534, "I _ happy.", "am"], [535, "The engines _ ready.", "are"], [536, "My ship _ here.", "is"],
  [537, "You _ in charge.", "are"], [538, "I _ curious.", "am"], [539, "This planet _ huge.", "is"],
  [540, "We _ almost there.", "are"], [541, "She _ a pilot.", "is"], [542, "I _ on board.", "am"],
  [543, "The lights _ on.", "are"], [544, "It _ dark outside.", "is"], [545, "I _ awake.", "am"],
  [546, "They _ lost.", "are"], [547, "He _ in orbit.", "is"], [548, "I _ out of fuel.", "am"],
  [890, "I _ ready for school.", "am"], [891, "My friends _ outside.", "are"],
  [892, "The dog _ thirsty.", "is"], [893, "We _ on the bus.", "are"],
  [894, "I _ good at maths.", "am"], [895, "Your keys _ here.", "are"],
  [896, "The water _ cold.", "is"], [897, "I _ twelve years old.", "am"],
  [898, "Tom and Ben _ brothers.", "are"], [899, "My bike _ new.", "is"],
  [900, "I _ afraid of spiders.", "am"], [901, "You _ very kind.", "are"],
  [902, "Lunch _ ready.", "is"], [903, "I _ at the park.", "am"],
  [904, "Her cat _ asleep.", "is"],
];

// The verb on its own can have a different Czech equivalent from the idiom.
const meanings = {
  ask: "zeptat se", keep: "udržet, uchovat", make: "udělat, vyrobit",
  take: "vzít", catch: "chytit, stihnout", ride: "jet na kole či na koni",
  wear: "mít na sobě", score: "skórovat", light: "zapálit",
  spot: "všimnout si", mute: "vypnout zvuk", share: "sdílet, rozdělit si",
};

// Permanent IDs. Each translation reserves both directions, verbs also reserve
// two grammar slots at +1000. Keep dictionary answers separate from phrase wording.
const extraVerbs = [
  [732, "be on time", "být", "včas"],
  [734, "become famous", "stát se", "slavným"],
  [736, "begin a lesson", "začít", "hodinu"],
  [738, "bend a wire", "ohnout", "drát"],
  [740, "bite an apple", "kousnout", "do jablka"],
  [742, "blow bubbles", "foukat", "bubliny"],
  [744, "break a glass", "rozbít", "sklenici"],
  [746, "bring a snack", "přinést", "svačinu"],
  [748, "come home", "přijít", "domů"],
  [750, "cost five pounds", "stát", "pět liber", "stát (o ceně)"],
  [752, "cut the bread", "krájet", "chléb"],
  [754, "do an exercise", "udělat", "cvičení"],
  [756, "drive a car", "řídit", "auto"],
  [758, "fall into the water", "spadnout", "do vody"],
  [760, "feel better", "cítit se", "lépe"],
  [762, "fight for freedom", "bojovat", "za svobodu"],
  [764, "fly to London", "letět", "do Londýna"],
  [766, "forgive a friend", "odpustit", "kamarádovi"],
  [768, "freeze in winter", "zamrznout", "v zimě"],
  [770, "get a present", "dostat", "dárek"],
  [772, "give advice", "dát", "radu"],
  [774, "go to the park", "jít", "do parku"],
  [776, "grow quickly", "růst", "rychle"],
  [778, "have a plan", "mít", "plán"],
  [780, "hear a noise", "slyšet", "hluk"],
  [782, "hit the target", "trefit", "terč"],
  [784, "hold a rope", "držet", "lano"],
  [786, "hurt a friend", "ublížit", "kamarádovi"],
  [788, "leave early", "odejít", "brzy"],
  [790, "lend a friend a pen", "půjčit", "kamarádovi pero", "půjčit někomu"],
  [792, "let the children play", "nechat", "děti hrát si"],
  [794, "lie on the grass", "ležet", "na trávě"],
  [796, "lose a key", "ztratit", "klíč"],
  [798, "mean a lot", "znamenat", "hodně"],
  [800, "meet a friend", "potkat", "kamaráda"],
  [802, "pay by card", "platit", "kartou"],
  [804, "put a cup on the table", "položit", "hrnek na stůl"],
  [806, "ring the bell", "rozeznít", "zvonek"],
  [808, "rise slowly", "stoupat", "pomalu"],
  [810, "run a marathon", "běžet", "maraton"],
  [812, "say hello", "říct", "ahoj"],
  [814, "see a rainbow", "vidět", "duhu"],
  [816, "sell fruit", "prodávat", "ovoce"],
  [818, "shake a bottle", "zatřást", "lahví"],
  [820, "shine brightly", "svítit", "jasně"],
  [822, "shoot at the goal", "střílet", "na branku"],
  [824, "show a photo", "ukázat", "fotku"],
  [826, "shut the gate", "zavřít", "bránu"],
  [828, "sing a song", "zpívat", "písničku"],
  [830, "sit by the window", "sedět", "u okna"],
  [832, "sleep well", "spát", "dobře"],
  [834, "speak English", "mluvit", "anglicky"],
  [836, "spend time outside", "trávit", "čas venku"],
  [838, "stand in line", "stát", "ve frontě", "stát na nohou"],
  [840, "steal a bike", "ukrást", "kolo"],
  [842, "swim in the sea", "plavat", "v moři"],
  [844, "teach maths", "učit", "matematiku", "učit někoho"],
  [846, "tear a sheet of paper", "roztrhnout", "list papíru"],
  [848, "think about the future", "přemýšlet", "o budoucnosti"],
  [850, "understand the question", "rozumět", "otázce"],
  [852, "wake up early", "probudit se", "brzy"],
  [854, "play tennis", "hrát", "tenis"],
  [856, "study English", "studovat", "angličtinu"],
  [858, "like music", "mít rád", "hudbu"],
];

const extraAdjectives = [
  [860, "a tall tree", "vysoký", "vysoký strom"],
  [862, "a short story", "krátký", "krátký příběh"],
  [864, "a wide river", "široký", "široká řeka"],
  [866, "a full glass", "plný", "plná sklenice"],
  [868, "a light suitcase", "lehký", "lehký kufr"],
  [870, "a slow bus", "pomalý", "pomalý autobus"],
  [872, "a warm coat", "teplý", "teplý kabát"],
  [874, "a dirty shirt", "špinavý", "špinavá košile"],
  [876, "a clean plate", "čistý", "čistý talíř"],
  [878, "a soft pillow", "měkký", "měkký polštář"],
  [880, "a hard stone", "tvrdý", "tvrdý kámen"],
  [882, "an expensive watch", "drahý", "drahé hodinky"],
  [884, "a cheap ticket", "levný", "levná jízdenka"],
  [886, "a thirsty dog", "žíznivý", "žíznivý pes"],
  [888, "an old castle", "starý", "starý hrad"],
];

export function words(topic) {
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
  if (topic === "verbs") {
    for (const [id, en, inflected, rest, czech = inflected] of extraVerbs) {
      entries.push({ id, en, english: en.split(" ")[0], cs: inflected + " " + rest, inflected, czech });
    }
  }
  if (topic === "adjectives") {
    for (const [id, en, czech, cs] of extraAdjectives) {
      entries.push({ id, en, czech, cs, english: en.split(" ")[1], inflected: cs.split(" ")[0] });
    }
  }
  for (const [source, cefr, cefrSource = "cambridge"] of vocabularySources) {
    for (const [id, , english, czech, en, cs, inflected = czech, tags] of source[topic] ?? []) {
      const entry = { id, english, czech, en, cs, inflected };
      if (cefr) Object.assign(entry, { cefr, cefrSource });
      if (tags) entry.tags = tags;
      entries.push(entry);
    }
  }
  return entries;
}

export const variants = {
  Get: "UK · got – got. US · got – gotten ve významu „dostat“. Pro vlastnictví platí have got i v USA.",
  Learn: "UK · learnt – learnt i learned – learned. US · obvykle learned – learned.",
  Shine: "UK · obvykle shone – shone. US · také shined – shined. Pro leštění použij shined.",
};
