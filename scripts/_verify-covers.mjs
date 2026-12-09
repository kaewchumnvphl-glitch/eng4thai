import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { Pool } from "pg";
import fs from "node:fs";
import path from "node:path";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const { rows } = await pool.query(
  "select post_number, slug, cover_image from posts order by post_number"
);
await pool.end();

const covers = rows.map((r) => r.cover_image);
const unique = new Set(covers);
const duplicates = [...unique].filter((c) => covers.filter((x) => x === c).length > 1);
const missing = rows.filter(
  (r) => r.cover_image && !fs.existsSync(path.join("public", r.cover_image.replace(/^\//, "")))
);

console.log(`posts=${rows.length} unique_covers=${unique.size}`);
if (duplicates.length) {
  console.log("DUPLICATE COVERS:");
  for (const d of duplicates) {
    const nums = rows.filter((r) => r.cover_image === d).map((r) => r.post_number);
    console.log(`  ${d} -> posts ${nums.join(",")}`);
  }
} else {
  console.log("no duplicate cover paths");
}
if (missing.length) {
  console.log("MISSING FILES:");
  for (const m of missing) console.log(`  #${m.post_number} ${m.cover_image}`);
} else {
  console.log("all cover files exist on disk");
}
