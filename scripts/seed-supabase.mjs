// Copia os imóveis de demonstração (data/seed.json) para o Supabase.
// Uso: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed-supabase.mjs
import { readFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}
const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const seed = JSON.parse(readFileSync(new URL("../data/seed.json", import.meta.url), "utf8"));

const s = await db.from("settings").upsert({ id: 1, data: seed.settings });
if (s.error) throw s.error;
for (const p of seed.properties) {
  const r = await db.from("properties").upsert({ id: p.id, data: p, created_at: p.createdAt, updated_at: p.updatedAt });
  if (r.error) throw r.error;
  console.log("ok:", p.title);
}
