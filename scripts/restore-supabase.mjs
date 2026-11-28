// Restaura backups/dados.json no Supabase (sobrescreve imóveis com o mesmo id).
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/restore-supabase.mjs
import { readFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}
const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const backup = JSON.parse(readFileSync(new URL("../backups/dados.json", import.meta.url), "utf8"));

if (backup.settings) {
  const r = await db.from("settings").upsert({ id: 1, data: backup.settings });
  if (r.error) throw r.error;
}
for (const p of backup.properties) {
  const r = await db.from("properties").upsert({ id: p.id, data: p, created_at: p.createdAt, updated_at: p.updatedAt });
  if (r.error) throw r.error;
  console.log("restaurado:", p.title);
}
