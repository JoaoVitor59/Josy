import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Store } from "./index";
import type { Property, Settings } from "../types";
import { DEFAULT_SETTINGS } from "./defaults";
import { newId } from "../format";
import { extFor } from "./local";

/**
 * Armazenamento de produção no Supabase (Postgres + Storage).
 * Tabelas criadas por supabase/schema.sql. A chave service_role fica só no servidor.
 */
export function supabaseStore(): Store {
  let client: SupabaseClient | null = null;
  const db = () =>
    (client ??= createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false },
    }));
  const bucket = process.env.SUPABASE_BUCKET || "imoveis";

  return {
    async getSettings() {
      const { data, error } = await db().from("settings").select("data").eq("id", 1).maybeSingle();
      if (error) throw error;
      return { ...DEFAULT_SETTINGS, ...((data?.data as Settings) ?? {}) };
    },
    async saveSettings(s) {
      const { error } = await db().from("settings").upsert({ id: 1, data: s });
      if (error) throw error;
    },
    async listProperties() {
      const { data, error } = await db().from("properties").select("data").order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((r) => r.data as Property);
    },
    async getProperty(id) {
      const { data, error } = await db().from("properties").select("data").eq("id", id).maybeSingle();
      if (error) throw error;
      return (data?.data as Property) ?? null;
    },
    async saveProperty(p) {
      const { error } = await db()
        .from("properties")
        .upsert({ id: p.id, data: p, created_at: p.createdAt, updated_at: p.updatedAt });
      if (error) throw error;
    },
    async deleteProperty(id) {
      const { error } = await db().from("properties").delete().eq("id", id);
      if (error) throw error;
    },
    async uploadImage(file: File) {
      const name = `${new Date().getFullYear()}/${newId()}.${extFor(file.type)}`;
      const { error } = await db()
        .storage.from(bucket)
        .upload(name, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
      if (error) throw error;
      return db().storage.from(bucket).getPublicUrl(name).data.publicUrl;
    },
  };
}
