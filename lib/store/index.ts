import type { Property, Settings } from "../types";
import { localStore } from "./local";
import { supabaseStore } from "./supabase";
import { withDefaults } from "../normalize";

export interface Store {
  getSettings(): Promise<Settings>;
  saveSettings(s: Settings): Promise<void>;
  listProperties(): Promise<Property[]>;
  getProperty(id: string): Promise<Property | null>;
  saveProperty(p: Property): Promise<void>;
  deleteProperty(id: string): Promise<void>;
  uploadImage(file: File): Promise<string>;
}

export const usingSupabase = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export const store: Store = usingSupabase ? supabaseStore() : localStore();

export async function publishedProperties(): Promise<Property[]> {
  const all = await store.listProperties();
  return all.filter((p) => p.published).map(withDefaults);
}

export async function propertyBySlug(slug: string): Promise<Property | null> {
  const all = await store.listProperties();
  const p = all.find((x) => x.slug === slug);
  return p ? withDefaults(p) : null;
}

/** Marca d'água de versão: muda sempre que algo é salvo no painel. */
export async function contentVersion(): Promise<string> {
  const [s, all] = await Promise.all([store.getSettings(), store.listProperties()]);
  const latest = all.reduce((m, p) => (p.updatedAt > m ? p.updatedAt : m), s.updatedAt);
  return `${latest}:${all.length}`;
}
