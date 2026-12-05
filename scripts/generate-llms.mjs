// generate-llms.mjs — writes public/llms.txt from lib/site-data.ts +
// lib/film.ts (single source of truth; never hand-edit the output).
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { llmsSource } from "../lib/site-data.ts";

const out = join(process.cwd(), "public", "llms.txt");
writeFileSync(out, llmsSource(), "utf8");
console.log(`[generate-llms] wrote ${out}`);
