import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query(
  `SELECT id, post_number, slug, status,
          length(title) AS title_len,
          length(excerpt) AS excerpt_len,
          title, excerpt
   FROM posts
   WHERE slug LIKE 'post-english-for-%' OR post_number >= 144
   ORDER BY post_number`
);

console.log("count=" + rows.length);
for (const r of rows) {
  console.log(
    `#${r.post_number} [${r.status}] title=${r.title_len} excerpt=${r.excerpt_len} ${r.slug}`
  );
  console.log("  T: " + r.title);
  console.log("  E: " + r.excerpt);
}

// also audit ALL posts for out-of-range lengths
const all = await client.query(
  `SELECT post_number, slug, length(title) tl, length(excerpt) el FROM posts WHERE status='published' ORDER BY post_number`
);
const tooLongTitle = all.rows.filter((r) => r.tl > 90);
const tooLongExcerpt = all.rows.filter((r) => r.el > 320);
const tooShortExcerpt = all.rows.filter((r) => r.el < 80);
console.log("--- all published: " + all.rows.length);
console.log("title>90: " + JSON.stringify(tooLongTitle.map((r) => [r.post_number, r.tl])));
console.log("excerpt>320: " + JSON.stringify(tooLongExcerpt.map((r) => [r.post_number, r.el])));
console.log("excerpt<80: " + JSON.stringify(tooShortExcerpt.map((r) => [r.post_number, r.el])));

await client.end();
