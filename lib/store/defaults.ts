import type { Settings } from "../types";

export const DEFAULT_SETTINGS: Settings = {
  brokerName: "Josy Imóveis",
  creci: "CRECI 00000-F",
  whatsapp: "5511999999999",
  email: "contato@exemplo.com.br",
  instagram: "@josyimoveis",
  city: "Sua cidade",
  heroTitle: "Encontre sua casa no bairro certo.",
  heroSubtitle:
    "Explore o bairro. As casas coloridas estão à venda: clique para visitar o imóvel por dentro, cômodo por cômodo.",
  about:
    "Atendimento direto com a corretora, do primeiro contato à entrega das chaves. Cada imóvel é visitado, fotografado e apresentado com todos os detalhes.",
  updatedAt: new Date(0).toISOString(),
};
