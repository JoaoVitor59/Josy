export type PropertyType = "apartamento" | "casa" | "terreno";
export type PropertyStatus = "disponivel" | "reservado" | "vendido";

/** Grupo de fotos de um ambiente (Sala, Cozinha, Quarto…). */
export interface Room {
  id: string;
  name: string;
  description: string;
  photos: string[];
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  type: PropertyType;
  status: PropertyStatus;
  published: boolean;
  price: number;
  /** Bairro (ex.: Centro, Serraria). */
  neighborhood: string;
  /** Cidade (ex.: Diadema). */
  city: string;
  address: string;
  area: number;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  description: string;
  highlights: string[];
  /** Foto principal (primeira da galeria e a do anúncio na lista). */
  cover: string | null;
  rooms: Room[];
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
  apartamento: "Apartamento",
  casa: "Casa",
  terreno: "Terreno",
};

export const TYPE_PLURAL: Record<PropertyType, string> = {
  apartamento: "Apartamentos",
  casa: "Casas",
  terreno: "Terrenos",
};

export const STATUS_LABEL: Record<PropertyStatus, string> = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
};
