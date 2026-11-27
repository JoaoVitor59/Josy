export type PropertyType = "casa" | "apartamento";
export type PropertyStatus = "disponivel" | "reservado" | "vendido";

export interface Hotspot {
  /** Posição em % da largura/altura da imagem panorâmica (0–100). */
  x: number;
  y: number;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  photos: string[];
  hotspot: Hotspot | null;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  type: PropertyType;
  status: PropertyStatus;
  published: boolean;
  price: number;
  neighborhood: string;
  address: string;
  area: number;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  description: string;
  highlights: string[];
  /** Foto principal (fachada / vista aérea). */
  cover: string | null;
  /** Imagem panorâmica do imóvel inteiro (planta 3D, maquete, vista de cima). */
  plan: string | null;
  rooms: Room[];
  /** Lote do mapa do bairro onde a casa colorida aparece. */
  lotId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  brokerName: string;
  creci: string;
  whatsapp: string;
  email: string;
  instagram: string;
  city: string;
  heroTitle: string;
  heroSubtitle: string;
  about: string;
  updatedAt: string;
}

export const TYPE_LABEL: Record<PropertyType, string> = {
  casa: "Casa",
  apartamento: "Apartamento",
};

export const STATUS_LABEL: Record<PropertyStatus, string> = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
};
