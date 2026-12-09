import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { Pool } from "pg";
import fs from "node:fs";

const state = JSON.parse(fs.readFileSync("scripts/_cover-state.json", "utf8"));
const done = Object.values(state.jobs).filter((j) => j.status === "done");
if (!done.length) throw new Error("no completed cover jobs");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();
try {
  await client.query("begin");
  let updated = 0;
  for (const job of done) {
    const cover = `/images/covers/${job.slug}.jpg`;
    const r = await client.query(
      "update posts set cover_image = $1, updated_at = now() where post_number = $2",
      [cover, job.postNumber]
    );
    updated += r.rowCount;
  }
  await client.query("commit");
  console.log(`updated ${updated} posts`);
  const { rows } = await client.query(
    "select cover_image, count(*)::int as n from posts group by cover_image order by n desc"
  );
  for (const row of rows) console.log(row.n, row.cover_image);
} catch (err) {
  await client.query("rollback");
  throw err;
} finally {
  client.release();
  await pool.end();
}
