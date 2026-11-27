import type { PropertyType } from "./types";

/**
 * Mapa ilustrado do bairro (visto de cima). Cada lote pode receber um imóvel
 * pelo painel. Lotes sem imóvel aparecem acinzentados e não são clicáveis.
 */

export type LotKind = "casa" | "predio";

export interface Lot {
  id: string;
  kind: LotKind;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const MAP_W = 1200;
export const MAP_H = 760;

/** Eixos das ruas (centro), largura ROAD. */
export const ROAD = 44;
export const ROADS_X = [380, 800];
export const ROADS_Y = [250, 520];

interface Block {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rows: LotKind[][];
}

const BLOCKS: Block[] = [
  { id: "A", x: 18, y: 18, w: 322, h: 192, rows: [["casa", "casa", "predio"], ["casa", "casa", "casa", "casa"]] },
  { id: "B", x: 420, y: 18, w: 340, h: 192, rows: [["predio", "predio"], ["casa", "casa", "casa", "casa"]] },
  { id: "C", x: 840, y: 18, w: 342, h: 192, rows: [["casa", "casa", "casa", "casa"], ["casa", "predio", "casa"]] },
  { id: "D", x: 18, y: 290, w: 322, h: 190, rows: [["casa", "casa", "casa", "casa"], ["predio", "casa", "casa"]] },
  { id: "F", x: 840, y: 290, w: 342, h: 190, rows: [["predio", "casa", "casa"], ["casa", "casa", "predio"]] },
  { id: "G", x: 18, y: 560, w: 322, h: 182, rows: [["casa", "predio", "casa"], ["casa", "casa", "casa", "casa"]] },
  { id: "H", x: 420, y: 560, w: 340, h: 182, rows: [["casa", "casa", "casa", "casa"], ["predio", "predio"]] },
  { id: "I", x: 840, y: 560, w: 342, h: 182, rows: [["casa", "casa", "predio"], ["casa", "casa", "casa", "casa"]] },
];

/** Quarteirão central vira praça. */
export const PARK = { x: 420, y: 290, w: 340, h: 190 };

function buildLots(): Lot[] {
  const gap = 10;
  const lots: Lot[] = [];
  for (const b of BLOCKS) {
    const rowH = (b.h - gap * (b.rows.length - 1)) / b.rows.length;
    let n = 1;
    b.rows.forEach((row, ri) => {
      const weights = row.map((k) => (k === "predio" ? 2 : 1));
      const total = weights.reduce((a, c) => a + c, 0);
      const usable = b.w - gap * (row.length - 1);
      let cx = b.x;
      row.forEach((kind, i) => {
        const w = (usable * weights[i]) / total;
        lots.push({
          id: `${b.id}${n++}`,
          kind,
          x: Math.round(cx),
          y: Math.round(b.y + ri * (rowH + gap)),
          w: Math.round(w),
          h: Math.round(rowH),
        });
        cx += w + gap;
      });
    });
  }
  return lots;
}

export const LOTS: Lot[] = buildLots();

export function lotById(id: string | null | undefined): Lot | undefined {
  return LOTS.find((l) => l.id === id);
}

export function lotFitsType(lot: Lot, type: PropertyType): boolean {
  return type === "casa" ? lot.kind === "casa" : lot.kind === "predio";
}

/** Paleta de telhados para os imóveis à venda (cada um ganha uma cor). */
export const ROOF_COLORS = ["#e07a4f", "#e9b949", "#4fb3a9", "#d96c8f", "#6f8fe0", "#9dc35b", "#c98bdb", "#f0965b"];
