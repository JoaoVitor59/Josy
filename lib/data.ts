import data from "@/data/imoveis.json";
import type { Property, Settings } from "./types";

/**
 * Os imóveis e os dados de contato ficam em data/imoveis.json.
 * Para mudar alguma coisa no site, edite esse arquivo (e as fotos em public/fotos) e publique de novo.
 */
export const settings = data.settings as Settings;

export const properties: Property[] = (data.properties as Property[])
  .slice()
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export function propertyBySlug(slug: string): Property | null {
  return properties.find((p) => p.slug === slug) ?? null;
}
