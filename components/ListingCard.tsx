import Link from "next/link";
import type { Property } from "@/lib/types";
import { STATUS_LABEL, TYPE_LABEL } from "@/lib/types";
import { formatPrice, galleryOf, placeOf } from "@/lib/format";

export function specsOf(p: Pick<Property, "area" | "bedrooms" | "bathrooms" | "parking">) {
  const s: string[] = [];
  if (p.area > 0) s.push(`${p.area} m²`);
  if (p.bedrooms > 0) s.push(`${p.bedrooms} ${p.bedrooms === 1 ? "quarto" : "quartos"}`);
  if (p.bathrooms > 0) s.push(`${p.bathrooms} ${p.bathrooms === 1 ? "banheiro" : "banheiros"}`);
  if (p.parking > 0) s.push(`${p.parking} ${p.parking === 1 ? "vaga" : "vagas"}`);
  return s;
}

export const financing = (p: Pick<Property, "highlights" | "description">) =>
  [...p.highlights, p.description].some((t) => /financ/i.test(t));

export default function ListingCard({ p }: { p: Property }) {
  const photos = galleryOf(p).length;
  const specs = specsOf(p);
  return (
    <Link href={`/imovel/${p.slug}`} className="card">
      <div className="card-img">
        {p.cover ? <img src={p.cover} alt={p.title} loading="lazy" /> : <div className="noimg">Sem foto</div>}
        {photos > 1 && (
          <span className="card-count" aria-label={`${photos} fotos`}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="6" width="18" height="14" rx="2" /><circle cx="12" cy="13" r="3.5" /><path d="M8 6l1.5-2h5L16 6" /></svg>
            {photos}
          </span>
        )}
        {p.status !== "disponivel" && <span className={`card-status ${p.status}`}>{STATUS_LABEL[p.status]}</span>}
      </div>
      <div className="card-body">
        <span className="card-type">{TYPE_LABEL[p.type]} à venda</span>
        <span className="card-price">{formatPrice(p.price)}</span>
        {specs.length > 0 && <span className="card-specs">{specs.join(" | ")}</span>}
        <h3 className="card-title">{p.title}</h3>
        <span className="card-place">{placeOf(p)}</span>
        {financing(p) && <span className="card-tag">Aceita financiamento</span>}
      </div>
    </Link>
  );
}
