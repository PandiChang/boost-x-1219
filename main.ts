// Boost X entry: validate POSTS.json and copy it to output.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw);
if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) throw new Error("1-4 posts");
const seen = new Set();
for (const url of data.posts) {
  if (!/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(url)) throw new Error(`bad url ${url}`);
  if (seen.has(url)) throw new Error(`dup ${url}`);
  seen.add(url);
}
const out = process.env.MAKEFUN_OUTPUT_DIR || join(here, "out");
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "POSTS.json"), raw);
const handles = new Set(data.posts.map((u: string) => u.split("/")[3].toLowerCase()));
if (handles.size !== 1) throw new Error("posts must share one X account");
console.log(`validated ${data.posts.length} post(s) from @${[...handles][0]}, wrote ${join(out, "POSTS.json")}`);
