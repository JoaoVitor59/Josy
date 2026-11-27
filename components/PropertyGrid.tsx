"use client";

import Link from "next/link";
import { useState } from "react";
import type { Property, PropertyType } from "@/lib/types";
import { STATUS_LABEL, TYPE_LABEL } from "@/lib/types";
import { formatPrice } from "@/lib/format";

type Card = Pick<Property, "slug" | "title" | "type" | "status" | "price" | "cover" | "neighborhood" | "area" | "bedrooms" | "bathrooms" | "parking">;

export default function PropertyGrid({ items }: { items: Card[] }) {
  const [filter, setFilter] = useState<PropertyType | "todos">("todos");
  const list = items.filter((p) => filter === "todos" || p.type === filter);
  const opts: { k: PropertyType | "todos"; label: string }[] = [
    { k: "todos", label: "Todos" },
    { k: "casa", label: "Casas" },
    { k: "apartamento", label: "Apartamentos" },
  ];
  return (
    <>
      <div className="section-head">
        <div>
          <div className="eyebrow">Portfólio</div>
          <h2>Imóveis à venda</h2>
        </div>
        <div className="filters" role="group" aria-label="Filtrar por tipo">
          {opts.map((o) => (
            <button key={o.k} className="chip" aria-pressed={filter === o.k} onClick={() => setFilter(o.k)}>
              {o.label}
            </button>
          ))}
        </div>
      </div>
      {list.length === 0 ? (
        <div className="empty">Nenhum imóvel nesta categoria no momento.</div>
      ) : (
        <div className="cards">
          {list.map((p) => (
            <Link key={p.slug} href={`/imovel/${p.slug}`} className="card">
              <div className="card-img">
                {p.cover && <img src={p.cover} alt={p.title} loading="lazy" />}
                <span className={`badge ${p.status}`}>
                  {p.status === "disponivel" ? TYPE_LABEL[p.type] : STATUS_LABEL[p.status]}
                </span>
              </div>
              <div className="card-body">
                <h3>{p.title}</h3>
                <div className="card-meta">
                  {p.neighborhood && <span>{p.neighborhood}</span>}
                  {p.area > 0 && <span>{p.area} m²</span>}
                  {p.bedrooms > 0 && <span>{p.bedrooms} quartos</span>}
                  {p.parking > 0 && <span>{p.parking} vagas</span>}
                </div>
                <div className="card-price">{formatPrice(p.price)}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
