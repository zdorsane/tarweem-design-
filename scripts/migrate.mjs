// Applies pending SQL migrations from supabase/migrations/ in filename order.
// Runs before `next build` on Vercel, where the Supabase connection string is
// available. Each file runs once, inside a transaction, and is recorded in
// public._migrations. Without a connection string (e.g. local builds) it skips.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import postgres from "postgres";

const url = process.env.POSTGRES_URL_NON_POOLING;
if (!url) {
  console.log("[migrate] POSTGRES_URL_NON_POOLING not set — skipping migrations.");
  process.exit(0);
}

const sql = postgres(url, { ssl: "require", max: 1, onnotice: () => {} });
const dir = join(process.cwd(), "supabase", "migrations");

try {
  await sql`create table if not exists public._migrations (name text primary key, applied_at timestamptz not null default now())`;
  await sql`alter table public._migrations enable row level security`; // not exposed through the API
  const applied = new Set((await sql`select name from public._migrations`).map((r) => r.name));
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();

  for (const file of files) {
    if (applied.has(file)) continue;
    console.log(`[migrate] applying ${file}`);
    const body = await readFile(join(dir, file), "utf8");
    await sql.begin(async (tx) => {
      await tx.unsafe(body);
      await tx`insert into public._migrations (name) values (${file})`;
    });
    console.log(`[migrate] applied ${file}`);
  }
  console.log("[migrate] database is up to date.");
} catch (err) {
  console.error("[migrate] failed:", err.message);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
