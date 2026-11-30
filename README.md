# Josy Imóveis: site

Vitrine simples, em preto e branco, no estilo de marketplace, com os imóveis à venda da corretora Josy. **Não tem painel**: as alterações são feitas pelo desenvolvedor, sob pedido.

No ar em https://josyimoveis.vercel.app

## Como o site funciona

1. **Página inicial**: busca no topo, filtros por tipo (apartamento, casa, terreno) e por cidade, e os anúncios em cards com foto, preço, bairro e a etiqueta "Aceita financiamento". No celular, a lista fica com a foto ao lado do texto.
2. **Página do imóvel**: galeria de fotos com miniaturas (tela cheia ao clicar, setas do teclado e arrastar no celular), caixa com preço e os botões "Agendar visita" e "Fazer uma pergunta" (WhatsApp com mensagem pronta), tabela de características, destaques, descrição e "Veja também".

## Como alterar o site (quando a Josy pedir)

Tudo fica em **`data/imoveis.json`**:

- `settings`: nome, CRECI, WhatsApp (só números, com 55 e DDD), e-mail, Instagram e os textos da página inicial. Campo vazio (`""`) não aparece no site.
- `properties`: um bloco por imóvel. Campos principais:
  - `title`, `type` (`apartamento`, `casa` ou `terreno`), `status` (`disponivel`, `reservado` ou `vendido`)
  - `price` (número, sem pontos; `0` mostra "Sob consulta"), `neighborhood` (bairro), `city`
  - `area`, `bedrooms`, `bathrooms`, `parking` (`0` não aparece)
  - `description` (use `\n\n` para pular parágrafo) e `highlights` (lista de destaques)
  - `cover` (foto principal) e `rooms` (fotos agrupadas por ambiente: `name` e `photos`)
  - `slug` (endereço da página: `/imovel/<slug>`) e `createdAt` (ordem na lista, os mais recentes primeiro)
- **Vendeu?** Mude `status` para `vendido` (fica no fim da lista com a etiqueta) ou apague o bloco.
- **Fotos novas**: coloque em `public/fotos/<slug>/` e use o caminho `/fotos/<slug>/nome.jpg`. Prefira JPG de até 2000 px.

Depois de editar: `npm run build` para conferir, faça o commit e publique (veja abaixo).

## Rodar no computador

```bash
npm install
npm run dev
```

Abra http://localhost:3000

## Publicar

Projeto `josyimoveis` na Vercel, ligado a este repositório. O site é todo estático (não precisa de banco de dados nem de variáveis de ambiente). Também funciona no Netlify (`netlify.toml`), cujo plano gratuito permite uso comercial.

## Estrutura

| Pasta | O que tem |
|---|---|
| `data/imoveis.json` | imóveis e dados de contato |
| `public/fotos` | fotos dos imóveis |
| `app/page.tsx` | página inicial (busca, filtros e lista) |
| `app/imovel/[slug]` | página do anúncio |
| `components/` | topo, rodapé, card do anúncio e galeria |
| `lib/` | leitura dos dados, tipos e formatação |

## Fotos

As fotos de `public/fotos` vieram de prints dos anúncios. Foram recortadas (sem a tela do celular), corrigidas em luz e cor, com nitidez e ampliadas 2×, sem IA, para não alterar o imóvel.
