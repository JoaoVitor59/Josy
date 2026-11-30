// Gera data/seed.json (imóveis iniciais do site). Rode: node scripts/make-seed.mjs
import { writeFileSync } from "fs";
const now = new Date().toISOString();
const f = (slug, name) => `/fotos/${slug}/${name}.jpg`;
const room = (slug, id, name, photos, description = "") => ({ id: `${slug}-${id}`, name, description, photos: photos.map((p) => f(slug, p)) });
const base = { status: "disponivel", published: true, price: 0, address: "", area: 0, bedrooms: 0, bathrooms: 0, parking: 0, updatedAt: now };

const seed = {
  settings: {
    brokerName: "Josy Imóveis",
    creci: "CRECI 00000-F",
    whatsapp: "5511999999999",
    email: "contato@exemplo.com.br",
    instagram: "@josyimoveis",
    city: "Diadema, São Bernardo e região",
    heroTitle: "Imóveis à venda com atendimento direto da corretora",
    heroSubtitle: "Apartamentos, casas e terrenos. Fale direto comigo pelo WhatsApp e agende sua visita.",
    about: "Atendimento direto com a corretora, do primeiro contato à entrega das chaves. Tiro suas dúvidas, acompanho a visita e ajudo com o financiamento bancário.",
    updatedAt: now,
  },
  properties: [
    {
      ...base, id: "centro-diadema", slug: "apartamento-centro-diadema", title: "Apartamento no Centro de Diadema", type: "apartamento",
      neighborhood: "Centro", city: "Diadema",
      description: "Apartamento no centro de Diadema, todo acabado e escriturado, no 4º andar. Dá para financiar pelo banco.\n\nSala com parede de destaque em textura e teto rebaixado em gesso com spots, corredor com claraboia, cozinha com azulejo até o teto e janela, e quartos com guarda-roupa embutido.",
      highlights: ["Escriturado", "Aceita financiamento bancário", "4º andar", "Todo acabado", "Teto em gesso com spots"],
      cover: f("apartamento-centro-diadema", "sala"),
      rooms: [
        room("apartamento-centro-diadema", "sala", "Sala", ["sala"]),
        room("apartamento-centro-diadema", "corredor", "Corredor", ["corredor"]),
        room("apartamento-centro-diadema", "cozinha", "Cozinha", ["cozinha", "cozinha-2"]),
        room("apartamento-centro-diadema", "quarto1", "Quarto", ["quarto-1", "quarto-1b"]),
        room("apartamento-centro-diadema", "quarto2", "Quarto", ["quarto-2"]),
      ],
      createdAt: "2026-11-30T12:05:00.000Z",
    },
    {
      ...base, id: "casa-grande-diadema", slug: "apartamento-casa-grande-diadema", title: "Apartamento no Casa Grande", type: "apartamento",
      neighborhood: "Casa Grande", city: "Diadema",
      description: "Apartamento no Casa Grande, em Diadema, no 4º andar.\n\nPintura nova e piso porcelanato na sala e nos quartos. Banheiro com box de vidro e armários planejados, cozinha com pia e gabinete, e área de serviço com janela e varal de teto.",
      highlights: ["4º andar", "Pintura nova", "Piso porcelanato", "Banheiro com box e armários planejados"],
      cover: f("apartamento-casa-grande-diadema", "quarto-2"),
      rooms: [
        room("apartamento-casa-grande-diadema", "quarto2", "Quarto", ["quarto-2"]),
        room("apartamento-casa-grande-diadema", "sala", "Sala", ["sala"]),
        room("apartamento-casa-grande-diadema", "quarto1", "Quarto", ["quarto-1"]),
        room("apartamento-casa-grande-diadema", "cozinha", "Cozinha", ["cozinha"]),
        room("apartamento-casa-grande-diadema", "servico", "Área de serviço", ["area-de-servico"]),
        room("apartamento-casa-grande-diadema", "banheiro", "Banheiro", ["banheiro"]),
      ],
      createdAt: "2026-11-30T12:04:00.000Z",
    },
    {
      ...base, id: "serraria-diadema", slug: "apartamento-serraria-diadema", title: "Apartamento na Serraria", type: "apartamento",
      neighborhood: "Serraria", city: "Diadema",
      description: "Apartamento na Serraria, em Diadema. Aceita financiamento bancário.\n\nSala com parede de destaque, cozinha com armários planejados e bancada, quarto com guarda-roupa de portas de correr e piso cerâmico em todos os ambientes.",
      highlights: ["Aceita financiamento bancário", "Cozinha com armários planejados", "Guarda-roupa embutido", "Piso cerâmico em todo o apartamento"],
      cover: f("apartamento-serraria-diadema", "sala"),
      rooms: [
        room("apartamento-serraria-diadema", "sala", "Sala", ["sala"]),
        room("apartamento-serraria-diadema", "cozinha", "Cozinha", ["cozinha"]),
        room("apartamento-serraria-diadema", "corredor", "Corredor", ["corredor"]),
        room("apartamento-serraria-diadema", "quarto", "Quarto", ["quarto"]),
      ],
      createdAt: "2026-11-30T12:03:00.000Z",
    },
    {
      ...base, id: "sbc", slug: "apartamento-sao-bernardo-do-campo", title: "Apartamento em São Bernardo do Campo", type: "apartamento",
      neighborhood: "", city: "São Bernardo do Campo",
      description: "Apartamento em São Bernardo do Campo.\n\nSala para dois ambientes (estar e jantar) com janela ampla, cozinha, banheiro com box de vidro e piso claro. Janela com vista para a área verde do condomínio.",
      highlights: ["Sala para dois ambientes", "Banheiro com box de vidro", "Vista para área verde"],
      cover: f("apartamento-sbc", "sala"),
      rooms: [
        room("apartamento-sbc", "sala", "Sala", ["sala"]),
        room("apartamento-sbc", "cozinha", "Cozinha", ["cozinha"]),
        room("apartamento-sbc", "banheiro", "Banheiro", ["banheiro"]),
        room("apartamento-sbc", "vista", "Vista da janela", ["vista"]),
      ],
      createdAt: "2026-11-30T12:02:00.000Z",
    },
    {
      ...base, id: "itanhaem", slug: "terrenos-itanhaem", title: "Terrenos em Itanhaém", type: "terreno",
      neighborhood: "", city: "Itanhaém",
      description: "Terrenos em Itanhaém, no litoral sul de São Paulo.\n\nLotes cercados, com muito verde em volta, de frente para rua asfaltada e com rede elétrica na rua.",
      highlights: ["Rua asfaltada", "Rede elétrica na rua", "Terreno cercado", "Litoral sul de SP"],
      cover: f("terrenos-itanhaem", "terreno-1"),
      rooms: [room("terrenos-itanhaem", "fotos", "Terreno", ["terreno-1", "terreno-2"])],
      createdAt: "2026-11-30T12:01:00.000Z",
    },
  ],
};
writeFileSync(new URL("../data/seed.json", import.meta.url), JSON.stringify(seed, null, 2) + "\n");
console.log(`data/seed.json: ${seed.properties.length} imóveis`);
