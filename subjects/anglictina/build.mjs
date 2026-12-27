// Standalone Cloudflare asset directory, outside the working tree.
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = await mkdtemp(join(tmpdir(), "english-"));
const output = join(root, "public");
await mkdir(output);
for (const name of ["index.html", "style.css", "app.js", "lesson.js", "questions.js",
  "content.js", "review.js", "settings.js", "players.js", "progress.js"]) {
  const src = name === "questions.js" ? "../../games/anglictina/" + name : name;
  let text = await readFile(new URL(src, import.meta.url), "utf8");
  if (name === "index.html") text = text.replace('<a href="../../">← Předměty</a>', "<span></span>");
  if (name === "lesson.js") text = text.replace("../../games/anglictina/questions.js", "./questions.js");
  await writeFile(join(output, name), text);
}
console.log(root);
