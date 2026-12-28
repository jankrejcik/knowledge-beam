import { words } from "./content.js";
import { flyers } from "./flyers.js";
import { phrasal } from "./phrasal.js";
import { preliminary } from "./preliminary.js";

// Estimated difficulty for the target in its phrase. Keys are permanent vocabulary
// IDs, independent of spelling, display order and the learner's choice of book.
const levels = new Map();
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

for (const entries of [...Object.values(flyers), phrasal, ...Object.values(preliminary)]) {
  for (const [id, level] of entries) band(level, id);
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

export function describe(card) {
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
  if (!Number.isInteger(level) || !Number.isInteger(skill)) throw Error("Missing metadata for " + id);
  const track = base ? topic : topic + (reverse ? ":cs" : ":en");
  return { concept, skill, track, level: clampLevel(level) };
}
