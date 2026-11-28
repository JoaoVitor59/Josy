// Copia todos os imóveis e os dados do site do Supabase para backups/dados.json.
// Roda toda semana pelo GitHub Actions (.github/workflows/backup.yml) e pode ser rodado à mão:
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/backup-supabase.mjs
import { mkdirSync, writeFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}
const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const props = await db.from("properties").select("data").order("created_at", { ascending: true });
if (props.error) throw props.error;
const settings = await db.from("settings").select("data").eq("id", 1).maybeSingle();
if (settings.error) throw settings.error;

const out = {
  exportedAt: new Date().toISOString(),
  settings: settings.data?.data ?? null,
  properties: props.data.map((r) => r.data),
};
mkdirSync(new URL("../backups/", import.meta.url), { recursive: true });
writeFileSync(new URL("../backups/dados.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
console.log(`backup ok: ${out.properties.length} imóveis`);
