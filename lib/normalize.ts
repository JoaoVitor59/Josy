import type { Property, Room, Settings } from "./types";
import { newId, slugify } from "./format";
import { LOTS } from "./map";

const str = (v: unknown, max = 5000) => (typeof v === "string" ? v.slice(0, max) : "");
const num = (v: unknown) => {
  const n = typeof v === "number" ? v : Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};
const url = (v: unknown) => {
  const s = str(v, 2000);
  return s.startsWith("/") || s.startsWith("https://") || s.startsWith("http://") ? s : null;
};
const pct = (v: unknown) => Math.min(100, Math.max(0, num(v)));

export function normalizeRoom(r: Partial<Room>): Room {
  return {
    id: str(r.id, 40) || newId(),
    name: str(r.name, 80) || "Cômodo",
    description: str(r.description, 1000),
    photos: Array.isArray(r.photos) ? r.photos.map(url).filter((u): u is string => !!u).slice(0, 30) : [],
    hotspot: r.hotspot ? { x: pct(r.hotspot.x), y: pct(r.hotspot.y) } : null,
  };
}

export function normalizeProperty(input: Partial<Property>, existing: Property | null, all: Property[]): Property {
  const now = new Date().toISOString();
  const title = str(input.title, 120).trim() || "Novo imóvel";
  let slug = slugify(str(input.slug, 80) || title) || newId();
  const id = existing?.id ?? newId();
  let n = 2;
  const base = slug;
  while (all.some((p) => p.slug === slug && p.id !== id)) slug = `${base}-${n++}`;

  const lotId = LOTS.some((l) => l.id === input.lotId) ? (input.lotId as string) : null;
  // um lote só pode ter um imóvel
  const lotTaken = lotId && all.some((p) => p.lotId === lotId && p.id !== id);

  return {
    id,
    slug,
    title,
    type: input.type === "apartamento" ? "apartamento" : "casa",
    status: input.status === "reservado" || input.status === "vendido" ? input.status : "disponivel",
    published: Boolean(input.published),
    price: num(input.price),
    neighborhood: str(input.neighborhood, 120),
    address: str(input.address, 200),
    area: num(input.area),
    bedrooms: Math.round(num(input.bedrooms)),
    bathrooms: Math.round(num(input.bathrooms)),
    parking: Math.round(num(input.parking)),
    description: str(input.description, 8000),
    highlights: Array.isArray(input.highlights)
      ? input.highlights.map((h) => str(h, 120).trim()).filter(Boolean).slice(0, 20)
      : [],
    cover: url(input.cover),
    plan: url(input.plan),
    rooms: Array.isArray(input.rooms) ? input.rooms.slice(0, 40).map(normalizeRoom) : [],
    lotId: lotTaken ? null : lotId,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

export function normalizeSettings(input: Partial<Settings>): Settings {
  return {
    brokerName: str(input.brokerName, 80),
    creci: str(input.creci, 40),
    whatsapp: str(input.whatsapp, 30).replace(/[^\d+]/g, ""),
    email: str(input.email, 120),
    instagram: str(input.instagram, 60),
    city: str(input.city, 80),
    heroTitle: str(input.heroTitle, 140),
    heroSubtitle: str(input.heroSubtitle, 400),
    about: str(input.about, 2000),
    updatedAt: new Date().toISOString(),
  };
}
