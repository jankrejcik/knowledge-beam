import { cp, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const assets = new URL(".wrangler/japanese-public/", root);
await mkdir(assets, { recursive: true });
await cp(fileURLToPath(new URL("public/", root)), fileURLToPath(assets), { recursive: true });
for (const name of ["edition.js", "vocabulary.js"]) {
  await cp(new URL("japanese/" + name, root), new URL(name, assets));
}
console.log(fileURLToPath(assets));
