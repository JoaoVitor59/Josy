"use client";

import { LOTS, MAP_H, MAP_W, PARK, ROAD, ROADS_X, ROADS_Y, lotFitsType } from "@/lib/map";
import type { PropertyType } from "@/lib/types";

/** Mapa simplificado para escolher em qual lote a casa colorida aparece. */
export default function LotPicker({
  value,
  type,
  taken,
  onChange,
}: {
  value: string | null;
  type: PropertyType;
  taken: Record<string, string>;
  onChange: (id: string | null) => void;
}) {
  return (
    <div className="lot-picker">
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="group" aria-label="Escolha o lote no mapa">
        <rect width={MAP_W} height={MAP_H} fill="#e9e5dc" />
        {ROADS_X.map((x) => <rect key={x} x={x - ROAD / 2} y={0} width={ROAD} height={MAP_H} fill="#c9c3b6" />)}
        {ROADS_Y.map((y) => <rect key={y} x={0} y={y - ROAD / 2} width={MAP_W} height={ROAD} fill="#c9c3b6" />)}
        <rect x={PARK.x} y={PARK.y} width={PARK.w} height={PARK.h} rx={12} fill="#cfe0c8" />
        <text x={PARK.x + PARK.w / 2} y={PARK.y + PARK.h / 2 + 8} textAnchor="middle" fontSize={24} fill="#6c8a63">Praça</text>
        {LOTS.map((lot) => {
          const fits = lotFitsType(lot, type);
          const owner = taken[lot.id];
          const selected = value === lot.id;
          const free = fits && !owner;
          const fill = selected ? "#e8b65a" : owner ? "#9aa0aa" : fits ? "#ffffff" : "#ddd8cd";
          return (
            <g
              key={lot.id}
              className={free || selected ? "lp-free" : undefined}
              onClick={() => (free || selected) && onChange(selected ? null : lot.id)}
            >
              <title>
                {owner ? `${lot.id}: ocupado por ${owner}` : !fits ? `${lot.id}: lote de ${lot.kind === "casa" ? "casa" : "prédio"}` : `Lote ${lot.id}: clique para escolher`}
              </title>
              <rect className="lp-base" x={lot.x} y={lot.y} width={lot.w} height={lot.h} rx={6} fill={fill} stroke={selected ? "#1d1f24" : "#bdb6a8"} strokeWidth={selected ? 4 : 1.5} />
              <text x={lot.x + lot.w / 2} y={lot.y + lot.h / 2 + 7} textAnchor="middle" fontSize={20} fontWeight={600} fill={fits ? "#1d1f24" : "#aaa39a"}>
                {lot.kind === "predio" ? "🏢" : "🏠"} {lot.id}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ display: "flex", gap: 14, fontSize: 13, color: "#6b6f78", marginTop: 8, flexWrap: "wrap" }}>
        <span>⬜ livre</span>
        <span style={{ color: "#a07a2c" }}>🟨 escolhido</span>
        <span>◼️ ocupado por outro imóvel</span>
        <span>Casas vão em lotes 🏠, apartamentos em prédios 🏢.</span>
        {value && <button type="button" className="btn btn-sm" onClick={() => onChange(null)}>Tirar do mapa</button>}
      </div>
    </div>
  );
}
