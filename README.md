# Josy Imóveis: site + painel

Site de uma corretora autônoma (casas e apartamentos) com um painel interno onde ela mesma cadastra e edita os imóveis. O que ela salva no painel aparece no site na hora.

## Como o site funciona

Vitrine simples, em preto e branco, no estilo de marketplace (lista de anúncios + página do anúncio):

1. **Página inicial**: busca no topo, filtros por tipo (apartamento, casa, terreno) e por cidade, e os anúncios em cards com foto, preço, bairro e a etiqueta "Aceita financiamento". No celular, a lista fica com a foto ao lado do texto.
2. **Página do imóvel**: galeria de fotos com miniaturas (tela cheia ao clicar, setas do teclado e arrastar no celular), caixa com preço e os botões "Agendar visita" e "Fazer uma pergunta" (WhatsApp com mensagem pronta), tabela de características, destaques, descrição e "Veja também".

## Painel (`/admin`)

Entrada protegida por senha. Lá a corretora:

- cria, edita, publica, despublica e exclui imóveis;
- envia a foto principal e as fotos por ambiente (Sala, Cozinha, Quarto…), arrastando o arquivo ou escolhendo no celular. As fotos são reduzidas no navegador antes do envio;
- marca o imóvel como Reservado ou Vendido (vendido vai para o fim da lista, com a etiqueta);
- edita os dados do site em "Dados do site": nome, CRECI, WhatsApp, textos da página inicial e "sobre".

**Tempo real:** ao salvar, o site é revalidado na hora, e quem estiver com o site aberto vê a mudança em até cerca de 8 segundos, sem recarregar a página.

## Rodar no computador

```bash
npm install
cp .env.example .env.local   # defina ADMIN_PASSWORD
npm run dev
```

Site: http://localhost:3000 · Painel: http://localhost:3000/admin

Sem Supabase configurado, os dados ficam em `data/db.json` e as fotos em `data/uploads/`. Na primeira execução, os 5 imóveis de `data/seed.json` são copiados (gerados por `node scripts/make-seed.mjs`). Para recomeçar do zero, apague `data/db.json`.

## Publicar (Vercel + Supabase, ambos com plano gratuito)

A hospedagem na Vercel não guarda arquivos em disco, por isso em produção os dados e as fotos ficam no Supabase.

1. Crie um projeto em supabase.com e rode `supabase/schema.sql` no SQL Editor. Ele cria as tabelas e o bucket público `imoveis`.
2. Em *Project Settings → API*, copie a **Project URL** e a chave **service_role**.
3. Importe o repositório na Vercel e cadastre as variáveis de ambiente:
   - `ADMIN_PASSWORD`: senha do painel
   - `SESSION_SECRET`: texto longo e aleatório
   - `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`
4. Leve os imóveis iniciais para o Supabase:
   ```bash
   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed-supabase.mjs
   ```
5. Conecte o domínio da cliente na Vercel.

A chave `service_role` só é usada no servidor e nunca vai para o navegador.

## Estrutura

| Pasta | O que tem |
|---|---|
| `app/page.tsx` | página inicial (busca, filtros e lista) |
| `app/imovel/[slug]` | página do anúncio (galeria, preço, contato, características) |
| `app/admin` | painel (login, lista, editor, dados do site) |
| `app/api/admin/*` | API do painel (protegida pelo `middleware.ts`) |
| `components/ListingCard.tsx` | card do anúncio |
| `components/Gallery.tsx` | galeria de fotos com tela cheia |
| `components/admin/*` | editor e envio de fotos |
| `lib/store/*` | armazenamento (local ou Supabase) |
| `public/fotos` | fotos tratadas dos imóveis iniciais |

## Fotos

As fotos de `public/fotos` vieram de prints dos anúncios. Foram recortadas (sem a tela do celular), corrigidas em luz e cor, com nitidez e ampliadas 2×, sem IA, para não alterar o imóvel. Fotos novas entram pelo painel.
