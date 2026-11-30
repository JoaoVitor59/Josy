export function formatPrice(value: number): string {
  if (!value) return "Sob consulta";
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function whatsappLink(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Todas as fotos do imóvel, na ordem: capa e depois as de cada ambiente (sem repetir). */
export function galleryOf(p: { cover: string | null; rooms: { name: string; photos: string[] }[] }) {
  const out: { src: string; label: string }[] = [];
  const seen = new Set<string>();
  const add = (src: string, label: string) => {
    if (!src || seen.has(src)) return;
    seen.add(src);
    out.push({ src, label });
  };
  if (p.cover) add(p.cover, p.rooms.find((r) => r.photos.includes(p.cover!))?.name ?? "");
  for (const r of p.rooms) for (const src of r.photos) add(src, r.name);
  return out;
}

/** "Centro, Diadema" (bairro e cidade, sem repetir). */
export function placeOf(p: { neighborhood: string; city: string }) {
  return [p.neighborhood, p.city].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");
}

/** "5511983873851" → "(11) 98387-3851" */
export function phoneLabel(phone: string): string {
  const d = phone.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return phone;
}
