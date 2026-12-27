// Permanent IDs. Each translation reserves both directions, verbs also reserve
// two grammar slots at +1000. Keep dictionary answers separate from phrase wording.
const verbs = [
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

const adjectives = [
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

export const moreBe = [
  [890, "I _ ready for school.", "am"], [891, "My friends _ outside.", "are"],
  [892, "The dog _ thirsty.", "is"], [893, "We _ on the bus.", "are"],
  [894, "I _ good at maths.", "am"], [895, "Your keys _ here.", "are"],
  [896, "The water _ cold.", "is"], [897, "I _ twelve years old.", "am"],
  [898, "Tom and Ben _ brothers.", "are"], [899, "My bike _ new.", "is"],
  [900, "I _ afraid of spiders.", "am"], [901, "You _ very kind.", "are"],
  [902, "Lunch _ ready.", "is"], [903, "I _ at the park.", "am"],
  [904, "Her cat _ asleep.", "is"],
];

export function translations(topic, shared) {
  if (topic === "verbs") {
    return shared.concat(verbs.map(([id, en, inflected, rest, czech = inflected]) => ({
      id, en, english: en.split(" ")[0], cs: inflected + " " + rest, inflected, czech,
    })));
  }
  if (topic === "adjectives") {
    return shared.concat(adjectives.map(([id, en, czech, cs]) => ({
      id, en, czech, cs, english: en.split(" ")[1], inflected: cs.split(" ")[0],
    })));
  }
  return shared;
}

export const variants = {
  Get: "UK · got – got. US · got – gotten ve významu „dostat“. Pro vlastnictví platí have got i v USA.",
  Learn: "UK · learnt – learnt i learned – learned. US · obvykle learned – learned.",
  Shine: "UK · obvykle shone – shone. US · také shined – shined. Pro leštění použij shined.",
};
