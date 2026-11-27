# Josy Imóveis: site + painel

Site de uma corretora autônoma (casas e apartamentos) com um painel interno onde ela mesma cadastra e edita os imóveis. O que ela salva no painel aparece no site na hora.

## Como o site funciona

1. **Bairro visto de cima** (página inicial): mapa ilustrado com casas e prédios acinzentados. Os imóveis à venda aparecem **coloridos**, com um ponto pulsando. Passar o mouse mostra foto e preço; clicar abre o imóvel.
2. **Fachada**: foto grande com preço, metragem e botão "Explorar o imóvel por dentro".
3. **Visão panorâmica**: a imagem do imóvel inteiro (planta 3D ou maquete) com um ponto clicável em cada cômodo, mais a ficha ao lado.
4. **Cômodo em tela cheia**: fotos do ambiente com setas, atalhos para os outros cômodos e um minimapa para voltar à planta.

Botões de WhatsApp já vêm com a mensagem "Tenho interesse no imóvel X".

## Painel (`/admin`)

Entrada protegida por senha. Lá a corretora:

- cria, edita, publica, despublica e exclui imóveis;
- envia a foto de capa e a visão panorâmica (arrastando o arquivo ou escolhendo no celular). As fotos são reduzidas no navegador antes do envio;
- cria cômodos, envia várias fotos de cada um e **clica na planta** para marcar onde fica cada cômodo;
- escolhe em qual casa ou prédio do mapa o imóvel aparece colorido;
- marca o imóvel como Reservado ou Vendido (vendido sai do mapa);
- edita os dados do site em "Dados do site": nome, CRECI, WhatsApp, textos da página inicial e "sobre".

**Tempo real:** ao salvar, o site é revalidado na hora, e quem estiver com o site aberto vê a mudança em até cerca de 8 segundos, sem recarregar a página.

## Rodar no computador

```bash
npm install
cp .env.example .env.local   # defina ADMIN_PASSWORD
npm run dev
```

Site: http://localhost:3000 · Painel: http://localhost:3000/admin

Sem Supabase configurado, os dados ficam em `data/db.json` e as fotos em `data/uploads/`. Na primeira execução, os 2 imóveis de demonstração de `data/seed.json` são copiados. Para recomeçar do zero, apague `data/db.json`.

## Publicar (Vercel + Supabase, ambos com plano gratuito)

A hospedagem na Vercel não guarda arquivos em disco, por isso em produção os dados e as fotos ficam no Supabase.

1. Crie um projeto em supabase.com e rode `supabase/schema.sql` no SQL Editor. Ele cria as tabelas e o bucket público `imoveis`.
2. Em *Project Settings → API*, copie a **Project URL** e a chave **service_role**.
3. Importe o repositório na Vercel e cadastre as variáveis de ambiente:
   - `ADMIN_PASSWORD`: senha do painel
   - `SESSION_SECRET`: texto longo e aleatório
   - `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`
4. (Opcional) Leve os imóveis de demonstração para o Supabase:
   ```bash
   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed-supabase.mjs
   ```
5. Conecte o domínio da cliente na Vercel.

A chave `service_role` só é usada no servidor e nunca vai para o navegador.

## Estrutura

| Pasta | O que tem |
|---|---|
| `app/page.tsx` | página inicial (bairro + lista) |
| `app/imovel/[slug]` | página do imóvel (fachada → planta → cômodos) |
| `app/admin` | painel (login, lista, editor, dados do site) |
| `app/api/admin/*` | API do painel (protegida pelo `middleware.ts`) |
| `components/NeighborhoodMap.tsx` | mapa ilustrado do bairro (SVG) |
| `components/PropertyViewer.tsx` | visualizador do imóvel |
| `components/admin/*` | editor, envio de fotos, escolha de lote |
| `lib/map.ts` | desenho do bairro: quarteirões, lotes e cores |
| `lib/store/*` | armazenamento (local ou Supabase) |
| `public/demo` | imagens de demonstração (geradas no Canva) |

## Imagens de demonstração

As fotos em `public/demo` foram geradas por IA no Canva, apenas para a apresentação. Antes de ir ao ar, substitua-as pelas fotos reais pelo painel.
