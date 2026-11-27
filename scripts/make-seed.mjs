// Gera data/seed.json (dados de demonstração). Rode: node scripts/make-seed.mjs
import { writeFileSync } from "fs";
const now = new Date().toISOString();
const room = (id, name, photo, x, y, description = "") => ({ id, name, description, photos: [photo], hotspot: { x, y } });
const seed = {
  settings: {
    brokerName: "Josy Imóveis",
    creci: "CRECI 00000-F",
    whatsapp: "5511999999999",
    email: "contato@exemplo.com.br",
    instagram: "@josyimoveis",
    city: "Casas e apartamentos",
    heroTitle: "Encontre sua casa no bairro certo.",
    heroSubtitle: "Explore o bairro. As casas coloridas estão à venda: clique para visitar o imóvel por dentro, cômodo por cômodo.",
    about: "Atendimento direto com a corretora, do primeiro contato à entrega das chaves. Cada imóvel é visitado, fotografado e apresentado com todos os detalhes, para você conhecer tudo antes mesmo da visita.",
    updatedAt: now,
  },
  properties: [
    {
      id: "demo-casa", slug: "casa-jardim-das-acacias", title: "Casa Jardim das Acácias", type: "casa", status: "disponivel", published: true,
      price: 1290000, neighborhood: "Jardim das Acácias", address: "Rua das Acácias (endereço de exemplo)",
      area: 210, bedrooms: 3, bathrooms: 3, parking: 2,
      description: "Casa térrea com conceito aberto, sala integrada à cozinha gourmet e grandes portas de vidro que se abrem para a piscina. Suíte master com closet e área de lazer completa para receber a família.",
      highlights: ["Piscina aquecida", "Cozinha com ilha", "Suíte com closet", "Área de lazer coberta"],
      cover: "/demo/casa-fachada.jpg", plan: "/demo/casa-planta.jpg",
      rooms: [
        room("c-sala", "Sala de estar", "/demo/casa-sala.jpg", 30, 57, "Pé-direito alto e integração total com o jardim."),
        room("c-cozinha", "Cozinha", "/demo/casa-cozinha.jpg", 46, 36, "Ilha central em quartzo e armários sob medida."),
        room("c-suite", "Suíte master", "/demo/casa-suite.jpg", 27, 26, "Cabeceira ripada e iluminação indireta."),
        room("c-lazer", "Área de lazer", "/demo/casa-lazer.jpg", 72, 62, "Deck de madeira, piscina e espaço para refeições."),
      ],
      lotId: "D3", createdAt: "2026-11-02T12:00:00.000Z", updatedAt: now,
    },
    {
      id: "demo-ap", slug: "apartamento-vista-parque", title: "Apartamento Vista Parque", type: "apartamento", status: "disponivel", published: true,
      price: 780000, neighborhood: "Centro", address: "Av. Central (endereço de exemplo) · 9º andar",
      area: 86, bedrooms: 2, bathrooms: 2, parking: 1,
      description: "Apartamento de alto padrão com varanda gourmet e vista para a cidade. Sala ampla integrada à cozinha americana, suíte com vista e acabamento em porcelanato.",
      highlights: ["Varanda gourmet", "Vista panorâmica", "Portaria 24h", "Academia e piscina no prédio"],
      cover: "/demo/ap-fachada.jpg", plan: "/demo/ap-planta.jpg",
      rooms: [
        room("a-sala", "Sala de estar", "/demo/ap-sala.jpg", 40, 63, "Integrada à cozinha e à varanda."),
        room("a-quarto", "Suíte", "/demo/ap-quarto.jpg", 77, 30, "Janela do piso ao teto com vista da cidade."),
        room("a-banheiro", "Banheiro", "/demo/ap-banheiro.jpg", 54, 22, "Box de vidro e bancada em madeira."),
        room("a-varanda", "Varanda", "/demo/ap-varanda.jpg", 28, 77, "Pôr do sol todos os dias."),
      ],
      lotId: "F1", createdAt: "2026-11-01T12:00:00.000Z", updatedAt: now,
    },
  ],
};
writeFileSync(new URL("../data/seed.json", import.meta.url), JSON.stringify(seed, null, 2));
console.log("data/seed.json criado");
