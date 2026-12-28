import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { edition } from "../japanese/edition.js";

const root = new URL("../", import.meta.url);
const assets = new URL(".wrangler/japanese-public/", root);
await mkdir(assets, { recursive: true });
await cp(fileURLToPath(new URL("public/", root)), fileURLToPath(assets), { recursive: true });
for (const name of ["edition.js", "vocabulary.js"]) {
  await cp(new URL("japanese/" + name, root), new URL(name, assets));
}
const index = new URL("index.html", assets);
const html = await readFile(index, "utf8");
await writeFile(index, html
  .replace(/<title>[^<]*<\/title>/, "<title>" + edition.title + "</title>")
  .replace('<span id="editionTitle">Angličtina</span>', '<span id="editionTitle">' + edition.title + "</span>")
  .replace('<strong id="introEdition">Angličtina</strong>', '<strong id="introEdition">' + edition.title + "</strong>"));
console.log(fileURLToPath(assets));
