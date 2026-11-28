import { promises as fs } from "fs";
import path from "path";
import type { Store } from "./index";
import type { Property, Settings } from "../types";
import { DEFAULT_SETTINGS } from "./defaults";
import { newId } from "../format";

/**
 * Armazenamento local para desenvolvimento: data/db.json + data/uploads (servido em /uploads/...).
 * Em produção (Vercel), configure o Supabase — o disco do servidor não é permanente.
 */

interface DB {
  settings: Settings;
  properties: Property[];
}

const DB_FILE = path.join(process.cwd(), "data", "db.json");
const SEED_FILE = path.join(process.cwd(), "data", "seed.json");
export const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

let seeding: Promise<DB> | null = null;

async function read(): Promise<DB> {
  try {
    return JSON.parse(await fs.readFile(DB_FILE, "utf8"));
  } catch {
    // primeira execução: copia os dados de demonstração (uma vez só, mesmo com leituras simultâneas)
    seeding ??= (async () => {
      let db: DB = { settings: DEFAULT_SETTINGS, properties: [] };
      try {
        db = JSON.parse(await fs.readFile(SEED_FILE, "utf8"));
      } catch {}
      // em hospedagem sem disco gravável (Vercel/Netlify sem Supabase) o site funciona
      // só para leitura, mostrando os imóveis de demonstração
      await write(db).catch(() => {});
      return db;
    })();
    return seeding;
  }
}

async function write(db: DB) {
  await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, DB_FILE);
}

export function localStore(): Store {
  return {
    async getSettings() {
      return { ...DEFAULT_SETTINGS, ...(await read()).settings };
    },
    async saveSettings(s) {
      const db = await read();
      db.settings = s;
      await write(db);
    },
    async listProperties() {
      const db = await read();
      return [...db.properties].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async getProperty(id) {
      return (await read()).properties.find((p) => p.id === id) ?? null;
    },
    async saveProperty(p) {
      const db = await read();
      const i = db.properties.findIndex((x) => x.id === p.id);
      if (i >= 0) db.properties[i] = p;
      else db.properties.push(p);
      await write(db);
    },
    async deleteProperty(id) {
      const db = await read();
      db.properties = db.properties.filter((p) => p.id !== id);
      await write(db);
    },
    async uploadImage(file: File) {
      await fs.mkdir(UPLOAD_DIR, { recursive: true });
      const ext = extFor(file.type);
      const name = `${newId()}.${ext}`;
      await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
      return `/uploads/${name}`;
    },
  };
}

export function extFor(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "image/svg+xml") return "svg";
  return "jpg";
}
