import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { Pool } from "pg";
import fs from "node:fs";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const { rows } = await pool.query(`
  select p.post_number, p.slug, p.title, p.cover_image, p.level, p.tags,
         c.slug as category_slug, c.name_th as category_name
  from posts p
  left join categories c on c.id = p.category_id
  order by p.post_number
`);
const counts = new Map();
for (const r of rows) {
  const key = r.cover_image ?? "(none)";
  counts.set(key, (counts.get(key) ?? 0) + 1);
}
const out = {
  total: rows.length,
  coverCounts: [...counts.entries()].sort((a, b) => b[1] - a[1]),
  posts: rows,
};
fs.writeFileSync("scripts/_covers-data.json", JSON.stringify(out, null, 2), "utf8");
console.log("total posts:", rows.length);
for (const [k, v] of out.coverCounts) console.log(v, k);
await pool.end();
