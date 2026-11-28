"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { EASE, reducedMotion } from "@/lib/camera";
import { LOTS, MAP_H, MAP_W, PARK, ROAD, ROADS_X, ROADS_Y, ROOF_COLORS, type Lot } from "@/lib/map";
import type { Property } from "@/lib/types";
import { formatPrice } from "@/lib/format";

export interface MapListing {
  slug: string;
  title: string;
  price: number;
  cover: string | null;
  neighborhood: string;
  status: Property["status"];
  lotId: string;
}

/** Pseudo-aleatório estável por lote (para variar casas sem mudar a cada render). */
function rnd(seed: string, i = 0) {
  let h = 2166136261 ^ i;
  for (let c = 0; c < seed.length; c++) h = Math.imul(h ^ seed.charCodeAt(c), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

function Tree({ x, y, r, active }: { x: number; y: number; r: number; active?: boolean }) {
  return (
    <g>
      <circle cx={x + 3} cy={y + 4} r={r} fill="rgba(0,0,0,.28)" />
      <circle cx={x} cy={y} r={r} fill={active ? "#4f8f5b" : "#3d5546"} />
      <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.55} fill={active ? "#6fb07a" : "#4c6656"} />
    </g>
  );
}

function House({ lot, color }: { lot: Lot; color: string | null }) {
  const on = !!color;
  const pad = 9;
  const yardFill = on ? "#3f6b4a" : "#2c3440";
  const v = rnd(lot.id);
  // casa ocupa parte do lote; entrada de carro de um lado
  const hw = (lot.w - pad * 2) * (0.62 + v * 0.18);
  const hh = (lot.h - pad * 2) * 0.6;
  const hx = lot.x + pad + (v > 0.5 ? lot.w - pad * 2 - hw : 0);
  const hy = lot.y + pad + 4;
  const roof = color ?? "#59616e";
  const dark = on ? "rgba(0,0,0,.22)" : "rgba(0,0,0,.18)";
  const light = on ? "rgba(255,255,255,.22)" : "rgba(255,255,255,.07)";
  const ridgeInset = Math.min(hw, hh) / 2;
  const poolW = Math.min(30, (lot.w - pad * 2) * 0.35);
  return (
    <g>
      <rect x={lot.x} y={lot.y} width={lot.w} height={lot.h} rx={6} fill={yardFill} />
      {on && (
        <rect
          x={v > 0.5 ? lot.x + pad : lot.x + lot.w - pad - poolW}
          y={lot.y + lot.h - pad - 18}
          width={poolW}
          height={14}
          rx={3}
          fill="#5fd0e0"
          opacity={0.9}
        />
      )}
      {/* sombra */}
      <rect x={hx + 5} y={hy + 6} width={hw} height={hh} rx={2} fill="rgba(0,0,0,.35)" />
      <g className="roof">
        <rect x={hx} y={hy} width={hw} height={hh} rx={2} fill={roof} />
        {/* telhado de 4 águas: faces claras/escuras */}
        <polygon points={`${hx},${hy} ${hx + hw},${hy} ${hx + hw - ridgeInset},${hy + hh / 2} ${hx + ridgeInset},${hy + hh / 2}`} fill={light} />
        <polygon points={`${hx + hw},${hy} ${hx + hw},${hy + hh} ${hx + hw - ridgeInset},${hy + hh / 2}`} fill={dark} />
        <polygon points={`${hx},${hy + hh} ${hx + hw},${hy + hh} ${hx + hw - ridgeInset},${hy + hh / 2} ${hx + ridgeInset},${hy + hh / 2}`} fill={dark} opacity={0.6} />
        <line x1={hx + ridgeInset} y1={hy + hh / 2} x2={hx + hw - ridgeInset} y2={hy + hh / 2} stroke="rgba(0,0,0,.25)" strokeWidth={1} />
      </g>
      <Tree x={v > 0.5 ? lot.x + pad + 10 : lot.x + lot.w - pad - 10} y={lot.y + pad + 12} r={8} active={on} />
    </g>
  );
}

function Building({ lot, color }: { lot: Lot; color: string | null }) {
  const on = !!color;
  const pad = 10;
  const bx = lot.x + pad;
  const by = lot.y + pad;
  const bw = lot.w - pad * 2;
  const bh = lot.h - pad * 2;
  const roof = on ? "#e9e4da" : "#4a515d";
  const v = rnd(lot.id, 3);
  return (
    <g>
      <rect x={lot.x} y={lot.y} width={lot.w} height={lot.h} rx={6} fill={on ? "#35553f" : "#2a313c"} />
      <rect x={bx + 10} y={by + 12} width={bw} height={bh} rx={3} fill="rgba(0,0,0,.42)" />
      <g className="roof">
        <rect x={bx} y={by} width={bw} height={bh} rx={3} fill={roof} />
        <rect x={bx + 4} y={by + 4} width={bw - 8} height={bh - 8} rx={2} fill="none" stroke={on ? color! : "#5a626f"} strokeWidth={4} />
        {/* casas de máquinas / caixa d'água */}
        <rect x={bx + bw * 0.18} y={by + bh * 0.3} width={bw * 0.22} height={bh * 0.32} rx={2} fill={on ? "#c9c2b4" : "#3d434e"} />
        <rect x={bx + bw * 0.5} y={by + bh * 0.25} width={bw * 0.14} height={bh * 0.18} rx={2} fill={on ? "#bdb5a6" : "#3d434e"} />
        {on && v > 0.3 && (
          <rect x={bx + bw * 0.55} y={by + bh * 0.55} width={bw * 0.3} height={bh * 0.2} rx={3} fill="#5fd0e0" />
        )}
        {/* janelas iluminadas na borda (dá a sensação de prédio aceso) */}
        {Array.from({ length: 6 }).map((_, i) => (
          <rect
            key={i}
            x={bx + 8 + (i * (bw - 22)) / 5}
            y={by + bh - 7}
            width={6}
            height={3}
            fill={on ? "#ffd27a" : "#6a717d"}
            opacity={on ? 0.95 : 0.5}
          />
        ))}
      </g>
    </g>
  );
}

export default function NeighborhoodMap({ listings }: { listings: MapListing[] }) {
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const diving = useRef(false);

  // se voltou para cá com o véu do mergulho ainda na tela, tira
  useEffect(() => {
    document.querySelectorAll(".map-dive").forEach((v) => v.remove());
  }, []);

  /** A câmera mergulha no lote clicado e então abre o imóvel. */
  const dive = (lot: Lot, slug: string) => {
    const href = `/imovel/${slug}`;
    const svg = svgRef.current;
    if (diving.current) return;
    if (!svg || reducedMotion()) return router.push(href);
    diving.current = true;
    router.prefetch(href);
    setHover(null);
    svg.style.transformOrigin = `${((lot.x + lot.w / 2) / MAP_W) * 100}% ${((lot.y + lot.h / 2) / MAP_H) * 100}%`;
    svg.animate([{ transform: "scale(1)" }, { transform: "scale(7)" }], { duration: 1100, easing: EASE, fill: "forwards" });
    const veil = document.createElement("div");
    veil.className = "map-dive";
    veil.style.opacity = "0";
    document.body.appendChild(veil);
    veil
      .animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 700, easing: "ease-in", fill: "both" })
      .finished.then(() => router.push(href));
  };
  const [hover, setHover] = useState<{ l: MapListing; x: number; y: number } | null>(null);

  const byLot = useMemo(() => {
    const m = new Map<string, { listing: MapListing; color: string }>();
    listings.forEach((l, i) => m.set(l.lotId, { listing: l, color: ROOF_COLORS[i % ROOF_COLORS.length] }));
    return m;
  }, [listings]);

  const showTip = (l: MapListing, el: Element) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const a = el.getBoundingClientRect();
    const b = wrap.getBoundingClientRect();
    setHover({ l, x: a.left - b.left + wrap.scrollLeft + a.width / 2, y: a.top - b.top });
  };

  // árvores da praça e das calçadas (decorativas)
  const parkTrees = useMemo(
    () =>
      Array.from({ length: 26 }).map((_, i) => ({
        x: PARK.x + 16 + rnd("p", i) * (PARK.w - 32),
        y: PARK.y + 16 + rnd("q", i) * (PARK.h - 32),
        r: 9 + rnd("r", i) * 8,
      })).filter((t) => Math.hypot(t.x - (PARK.x + PARK.w / 2), t.y - (PARK.y + PARK.h / 2)) > 62),
    [],
  );

  return (
    <div className="map-wrap" ref={wrapRef} onMouseLeave={() => setHover(null)}>
      <div className="map-stage">
        <svg ref={svgRef} className="map-svg" viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label="Mapa ilustrado do bairro. Casas coloridas estão à venda.">
          <defs>
            <radialGradient id="glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffd27a" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ffd27a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ground" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#222a35" />
              <stop offset="100%" stopColor="#1a2029" />
            </linearGradient>
          </defs>
          <rect width={MAP_W} height={MAP_H} rx={22} fill="url(#ground)" />

          {/* ruas */}
          {ROADS_X.map((x) => (
            <g key={`rx${x}`}>
              <rect x={x - ROAD / 2} y={0} width={ROAD} height={MAP_H} fill="#12161d" />
              <line x1={x} y1={0} x2={x} y2={MAP_H} stroke="#d9c38a" strokeOpacity={0.35} strokeWidth={2} strokeDasharray="14 14" />
            </g>
          ))}
          {ROADS_Y.map((y) => (
            <g key={`ry${y}`}>
              <rect x={0} y={y - ROAD / 2} width={MAP_W} height={ROAD} fill="#12161d" />
              <line x1={0} y1={y} x2={MAP_W} y2={y} stroke="#d9c38a" strokeOpacity={0.35} strokeWidth={2} strokeDasharray="14 14" />
            </g>
          ))}
          {/* faixas de pedestre nos cruzamentos */}
          {ROADS_X.flatMap((x) =>
            ROADS_Y.map((y) => (
              <g key={`cw${x}${y}`} fill="#cfd3da" opacity={0.25}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <rect key={i} x={x - 18 + i * 8} y={y - ROAD / 2 - 12} width={4} height={10} />
                ))}
                {Array.from({ length: 5 }).map((_, i) => (
                  <rect key={`b${i}`} x={x - ROAD / 2 - 12} y={y - 18 + i * 8} width={10} height={4} />
                ))}
              </g>
            )),
          )}

          {/* praça */}
          <rect x={PARK.x} y={PARK.y} width={PARK.w} height={PARK.h} rx={14} fill="#2f4a38" />
          <ellipse cx={PARK.x + PARK.w / 2} cy={PARK.y + PARK.h / 2} rx={58} ry={38} fill="#2e6d7a" />
          <ellipse cx={PARK.x + PARK.w / 2 - 8} cy={PARK.y + PARK.h / 2 - 6} rx={40} ry={22} fill="#3a8797" opacity={0.6} />
          <path
            d={`M ${PARK.x} ${PARK.y + PARK.h / 2} Q ${PARK.x + 80} ${PARK.y + 40} ${PARK.x + PARK.w / 2 - 60} ${PARK.y + PARK.h / 2} M ${PARK.x + PARK.w / 2 + 60} ${PARK.y + PARK.h / 2} Q ${PARK.x + PARK.w - 80} ${PARK.y + PARK.h - 40} ${PARK.x + PARK.w} ${PARK.y + PARK.h / 2}`}
            stroke="#8b7f66"
            strokeOpacity={0.5}
            strokeWidth={6}
            fill="none"
          />
          {parkTrees.map((t, i) => (
            <Tree key={i} x={t.x} y={t.y} r={t.r} active />
          ))}

          {/* lotes */}
          {LOTS.map((lot) => {
            const hit = byLot.get(lot.id);
            const color = hit?.color ?? null;
            const body = lot.kind === "casa" ? <House lot={lot} color={color} /> : <Building lot={lot} color={color} />;
            if (!hit) return <g key={lot.id} aria-hidden="true">{body}</g>;
            const { listing } = hit;
            const cx = lot.x + lot.w / 2;
            const cy = lot.y + lot.h / 2;
            const go = () => dive(lot, listing.slug);
            return (
              <g
                key={lot.id}
                className={`lot-active${hover?.l.slug === listing.slug ? " is-hot" : ""}`}
                role="link"
                tabIndex={0}
                aria-label={`${listing.title}, ${formatPrice(listing.price)}. Abrir imóvel.`}
                onClick={go}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), go())}
                onMouseEnter={(e) => {
                  showTip(listing, e.currentTarget);
                  router.prefetch(`/imovel/${listing.slug}`);
                }}
                onFocus={(e) => showTip(listing, e.currentTarget)}
                onBlur={() => setHover(null)}
              >
                <ellipse cx={cx} cy={cy} rx={lot.w * 0.9} ry={lot.h * 0.9} fill="url(#glow)" />
                {body}
                <rect className="lot-ring" x={lot.x} y={lot.y} width={lot.w} height={lot.h} rx={6} fill="none" stroke={color!} strokeWidth={2} strokeOpacity={0.9} />
                <circle className="pulse" cx={cx} cy={lot.y - 2} r={14} fill={color!} opacity={0.5} />
                <circle cx={cx} cy={lot.y - 2} r={7} fill={color!} stroke="#fff" strokeWidth={2.5} />
              </g>
            );
          })}
        </svg>
      </div>

      {hover && (
        <div className="map-tip" style={{ left: hover.x, top: hover.y }}>
          {hover.l.cover && <img src={hover.l.cover} alt="" />}
          <b>{hover.l.title}</b>
          <span>{formatPrice(hover.l.price)}</span>
          <small>{hover.l.neighborhood || "Clique para visitar"}</small>
        </div>
      )}
    </div>
  );
}
