import { vocabularySources, words } from "./content.js";

// Estimated difficulty for the target in its phrase. Keys are permanent vocabulary
// IDs, independent of spelling, display order and the learner's choice of book.
const levels = new Map();
const sourcedCefr = new Map();
function band(level, ...ids) {
  for (const id of ids) {
    if (levels.has(id)) throw Error("Duplicate level for " + id);
    levels.set(id, level);
  }
}

band(1, 68, 70, 120, 122, 124, 138, 442, 386, 854, 858, 384, 888);
band(2, 66, 76, 78, 94, 110, 114, 134, 170, 286, 382, 426, 810, 828, 432, 436);
band(3, 72, 92, 104, 108, 118, 130, 178, 186, 258, 314, 466, 774, 814, 832, 440, 860);
band(4, 58, 90, 106, 126, 146, 154, 214, 266, 310, 422, 434, 748, 778, 830, 842, 396, 862);
band(5, 56, 62, 112, 116, 156, 176, 236, 322, 398, 430, 446, 498, 754, 838, 392, 416, 420);
band(6, 60, 74, 80, 82, 88, 128, 158, 194, 230, 482, 732, 764, 772, 800, 834, 380, 870, 872, 876);
band(7, 136, 140, 142, 162, 188, 198, 206, 234, 390, 410, 744, 770, 812, 824, 400, 874, 886);
band(8, 64, 86, 150, 164, 168, 182, 190, 222, 226, 238, 246, 282, 298, 418, 490, 746, 756, 856, 404, 866);
band(9, 96, 98, 102, 152, 166, 180, 204, 244, 260, 302, 306, 438, 458, 486, 504, 736, 760, 780, 852, 388, 428);
band(10, 132, 148, 174, 192, 242, 254, 262, 284, 312, 318, 342, 370, 406, 494, 502, 514, 752, 804, 848, 424, 452, 864);
band(11, 6, 22, 100, 144, 160, 184, 196, 212, 216, 250, 256, 288, 290, 354, 450, 462, 512, 750, 758, 802, 412, 444, 496);
band(12, 26, 84, 172, 200, 210, 224, 240, 294, 316, 402, 508, 528, 734, 784, 788, 844, 850, 408, 448, 476, 500);
band(13, 34, 38, 202, 218, 228, 264, 320, 414, 454, 506, 516, 532, 740, 776, 782, 796, 816, 456, 460, 492, 880);
band(14, 54, 208, 248, 270, 272, 278, 292, 394, 478, 518, 524, 742, 762, 786, 798, 806, 464, 468, 488, 878);
band(15, 24, 32, 220, 232, 268, 274, 296, 308, 474, 510, 520, 790, 794, 826, 836, 472, 868, 882, 884);
band(16, 10, 28, 52, 276, 300, 304, 326, 350, 470, 526, 738, 792, 820, 822, 840, 480);
band(18, 12, 20, 42, 252, 280, 338, 362, 530, 766, 768, 818, 332, 372, 484);
band(20, 4, 36, 46, 50, 330, 334, 378, 522, 808, 846, 336, 368, 376);
band(22, 0, 8, 14, 30, 346, 366, 340, 344, 364);
band(24, 2, 16, 40, 44, 48, 358, 374, 328, 348);
band(26, 18, 324, 356);
band(28, 352, 360);

for (const [source, cefr, cefrSource = "cambridge"] of vocabularySources) {
  for (const entries of Object.values(source)) {
    for (const [id, level] of entries) {
      band(level, id);
      if (cefr) sourcedCefr.set(id, { cefr, cefrSource });
    }
  }
}

// Keep irregular forms and older patterns tied to the first meaning of a verb.
const verbs = new Map();
for (const { english, id } of words("verbs")) {
  if (!verbs.has(english)) verbs.set(english, id);
}
const beLevels = new Map([
  [534, 1], [535, 6], [536, 3], [537, 15], [538, 10], [539, 8], [540, 9], [541, 4],
  [542, 13], [543, 8], [544, 5], [545, 7], [546, 10], [547, 16], [548, 17],
  [890, 4], [891, 6], [892, 3], [893, 2], [894, 7], [895, 5], [896, 2], [897, 2],
  [898, 5], [899, 2], [900, 9], [901, 3], [902, 3], [903, 4], [904, 5],
]);

export const clampLevel = n => Math.max(1, Math.min(30, n));

// Editorial exceptions for familiar vocabulary, published phrases and common irregular forms.
// The remaining original vocabulary uses its base difficulty as a rough estimate.
const estimates = {
  "Pre A1": [56, 58, 60, 62, 74, 76, 80, 82, 88, 90, 106, 112, 116, 126, 128, 140,
    154, 156, 178, 186, 188, 198, 214, 230, 236, 258, 266, 282, 286, 298, 310, 318,
    322, 384, 386, 396, 416, 420, 422, 426, 430, 434, 436, 446, 466, 482,
    732, 748, 754, 764, 772, 778, 810, 824, 830, 834, 838, 842, 856, 862, 870, 874, 876,
    534, 544, 890, 891, 892, 893, 895, 896, 897, 898, 899, 901, 902, 903,
    19010, 19012, 19020, 19022, 19024, 19026, 19028, 19030, 19032],
  A1: [64, 86, 96, 100, 146, 148, 152, 162, 164, 168, 176, 180, 184, 190, 216, 226,
    240, 244, 260, 302, 306, 314, 316, 388, 390, 408, 424, 438, 444, 452, 476, 486,
    750, 752, 758, 760, 780, 782, 788, 796, 800, 802, 804, 812, 836, 844, 848, 850,
    852, 882, 884, 886, 535, 536, 539, 540, 541, 543, 545, 546, 894, 900, 904,
    6002, 6004, 6008, 16402, 16406, 16514, 16600, 16602],
  A2: [12, 38, 530, 537, 538, 542, 547, 548, 6006, 6010, 6012,
    16404, 16416, 16420, 16422, 16424, 16434, 16438, 16502, 16506, 16604, 16606, 16608,
    16610, 16614, 16618, 16620, 16622, 16634, 16636, 16638, 16646, 16648,
    19054, 19056, 19058, 19060, 19062],
  B1: [0, 4, 16, 28, 40, 44, 48, 304, 344, 364, 374, 6014, 6016, 6018, 16652],
  B2: [16442, 16530, 16532, 16536],
};
const cefrEstimates = new Map();
for (const [cefr, ids] of Object.entries(estimates)) {
  for (const id of ids) {
    if (cefrEstimates.has(id)) throw Error("Duplicate CEFR estimate for " + id);
    cefrEstimates.set(id, cefr);
  }
}

const commonIrregular = new Set([549, 551, 555, 556, 557, 558, 559, 560, 561, 562, 563, 565, 566,
  567, 568, 569, 570, 574, 575, 576, 579, 580, 581, 583, 584, 590, 591, 592, 598, 600, 601,
  602, 603, 604, 607, 608, 609, 611, 615, 617, 618, 619, 620, 622, 624, 625, 628, 629, 633, 634, 635]);
const lessCommonIrregular = new Set([552, 554, 577, 595, 596, 606, 613, 614, 616, 627]);

function estimateCefr(topic, id, concept, difficulty) {
  if (topic === "irregular") {
    if (commonIrregular.has(id)) return "A1";
    return lessCommonIrregular.has(id) ? "B1" : "A2";
  }
  if (topic === "be") return cefrEstimates.get(id);
  if (topic === "present" && id >= 636 && id < 732) return "A1";
  const known = sourcedCefr.get(concept)?.cefr ?? cefrEstimates.get(concept);
  if (known) return known;
  if (topic === "prepositions") return "A1";
  if (concept >= 16400 && concept < 17000) return "B1";
  if (difficulty <= 4) return "Pre A1";
  if (difficulty <= 9) return "A1";
  if (difficulty <= 16) return "A2";
  if (difficulty <= 22) return "B1";
  return "B2";
}

export function describe(card) {
  if (card.reading) {
    const { id, reverse, topic, level } = card;
    return {
      concept: id - Number(reverse), skill: id, track: topic + (reverse ? ":cs" : ":en"),
      level: clampLevel(level + (reverse ? -1 : 1)), cefr: card.cefr, cefrSource: "estimate",
    };
  }
  const { topic, base, reverse, id } = card;
  const concept = card.concept ?? (base ? verbs.get(base.toLowerCase()) : id - Number(reverse));
  const difficulty = levels.get(concept);
  let skill = id;
  let level = difficulty;
  if (topic === "be") {
    skill = { am: 2900, is: 2901, are: 2902 }[card.answer];
    level = beLevels.get(id);
  } else if (topic === "present") {
    // All subjects using the same verb form share a review date.
    const third = card.answer !== base.replace(/^be\b/, "are");
    skill = 2000 + concept + Number(third);
    level += third ? 4 : 2;
  } else if (topic === "irregular") {
    level += new Set(card.forms).size + 3;
  } else {
    level += reverse ? -1 : 1;
  }
  const source = base ? undefined : sourcedCefr.get(concept);
  const cefr = source?.cefr ?? estimateCefr(topic, id, concept, difficulty);
  const cefrSource = source?.cefrSource ?? "estimate";
  if (!Number.isInteger(level) || !Number.isInteger(skill) || !cefr) throw Error("Missing metadata for " + id);
  const track = base ? topic : topic + (reverse ? ":cs" : ":en");
  return { concept, skill, track, level: clampLevel(level), cefr, cefrSource };
}
