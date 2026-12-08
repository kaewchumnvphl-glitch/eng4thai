import { config } from "dotenv";
import type { Config } from "drizzle-kit";

// อ่าน DATABASE_URL จาก .env.local ก่อน แล้วค่อย fallback ไป .env
config({ path: ".env.local" });
config();

const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error(
    "DATABASE_URL is required. Copy .env.example to .env.local and fill it in.",
  );
}

export default {
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: { url },
} satisfies Config;
