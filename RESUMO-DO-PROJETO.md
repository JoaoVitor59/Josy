# Resumo geral: projeto Josy Imóveis

> Documento de passagem de contexto. Reúne tudo o que foi feito até agora, para outro chat ou pessoa continuar do ponto onde paramos.
> Última atualização: 30/11/2026.

## ⚠️ Mudança de 30/11/2026: site novo, mais simples

A cliente não aceitou o orçamento da versão imersiva (mapa do bairro, planta 3D e transições de câmera). O site público foi refeito como uma **vitrine simples em preto e branco, no estilo de marketplace**:

- **Página inicial:** busca, filtros por tipo e cidade (com contagem) e cards com foto, preço, bairro e a etiqueta "Aceita financiamento". No celular, a lista tem a foto ao lado do texto.
- **Página do anúncio:** galeria com miniaturas e tela cheia, caixa de preço com "Agendar visita" e "Fazer uma pergunta" (WhatsApp), características, destaques, descrição e "Veja também".
- **Removidos:** mapa do bairro, lotes, planta 3D, pontos nos cômodos, transições de câmera e os 2 imóveis fictícios.
- **Modelo de dados:** novo tipo `terreno` e campo `city`; saíram `plan`, `lotId` e `hotspot`. Os "cômodos" viraram "fotos por ambiente".
- **Sem painel (decisão da cliente):** o orçamento com site + painel não foi aceito. Ficou só o site; quando a Josy quiser mudar algo, pede ao desenvolvedor, que cobra à parte. Foram removidos o `/admin`, a API, o login, o Supabase, o envio de fotos, a atualização ao vivo, o ping diário e o backup. Os dados ficam em `data/imoveis.json` (o README explica como editar) e o site é todo estático.
- **Publicado na Vercel:** https://josyimoveis.vercel.app (projeto `josyimoveis`). A branch de produção configurada na Vercel ainda é `claude/nice-ritchie-c8c2vh` (site antigo); os deploys de produção foram feitos manualmente a partir da branch `ccr-07172ac1-vh4e8y`.
- **Contatos reais:** WhatsApp (11) 98387-3851 e e-mail josy.santos2011@creci.org.br. Faltam o número do CRECI e o Instagram.
- **5 imóveis reais** (preço "Sob consulta"; metragem, quartos e vagas a preencher): Centro de Diadema, Casa Grande (Diadema), Serraria (Diadema), São Bernardo do Campo e Terrenos em Itanhaém.
- **Fotos:** recortadas dos prints e tratadas com ImageMagick (luz, cor, nitidez, 2×). O conector do Canva não oferece filtros nem "aprimorar automaticamente", por isso o tratamento foi feito fora dele. Ficaram de fora: a churrasqueira da Serraria (marca d'água de outro site) e o print tremido do banheiro de SBC.

As seções abaixo descrevem a versão anterior (com painel, Supabase e mapa) e ficam só como histórico.


---

## 1. O que é o projeto

Primeiro cliente fechado: **uma corretora autônoma** que vende **casas e apartamentos** sozinha. São dois sistemas:

1. **Site público:** vitrine dos imóveis com experiência visual imersiva, inspirada em vídeos de referência ("apartments sold online"): fachada → planta 3D em corte → clicar no cômodo → foto em tela cheia.
2. **Painel interno (`/admin`):** a corretora cadastra e edita tudo sozinha (fotos, descrição, preço, cômodos, posição no mapa) sem depender do desenvolvedor. O que ela salva aparece no site **em tempo real**.

**Orçamento da cliente:** baixo. Ela paga a criação; a ideia é não ter custo mensal (Supabase gratuito e hospedagem gratuita, com subdomínio do tipo `josyimoveis.vercel.app` ou `josyimoveis.netlify.app`, sem domínio próprio).

**Nome provisório:** "Josy Imóveis", CRECI `00000-F` e WhatsApp `5511999999999` são **placeholders**. A cliente troca em "Dados do site" no painel.

---

## 2. Repositório

- GitHub: `joaovitor59/josy`
- Branch de trabalho (e única branch, portanto a principal): `claude/nice-ritchie-c8c2vh`
- Prévia navegável estática (Artifact do Claude, privada): https://claude.ai/artifact/11VZ5Tshn31gkfhLhLMnpY

### Histórico de commits
1. Site imobiliário com mapa do bairro, visualizador de imóveis e painel administrativo
2. Transições de câmera fluidas entre bairro, fachada, planta e cômodos
3. Apartamento na Serraria (Diadema): fotos tratadas, planta 3D ilustrativa, fotos verticais em tela cheia
4. Planta da Serraria corrigida: sem porta solta, sala ligada ao corredor
5. Layout da tela da planta (Serraria) em alta resolução, para apresentação
6. Ping diário, backup semanal do Supabase, configuração do Netlify, modo somente leitura sem Supabase

---

## 3. Stack técnica

| Camada | Escolha |
|---|---|
| Framework | **Next.js 15.5** (App Router) + **React 19** + **TypeScript** |
| Estilo | CSS puro (`app/globals.css`), sem Tailwind. Fontes Fraunces (títulos) e Inter (texto) via `next/font` |
| Banco e arquivos (produção) | **Supabase** (Postgres + Storage), plano gratuito |
| Banco e arquivos (desenvolvimento) | `data/db.json` + `data/uploads/` (automático quando não há Supabase) |
| Autenticação do painel | Senha única (`ADMIN_PASSWORD`) + cookie assinado HMAC-SHA256 (`lib/auth.ts`) |
| Hospedagem | Vercel ou Netlify (os dois prontos). Netlify gratuito permite uso comercial; Vercel Hobby não |
| Animações | Web Animations API (`lib/camera.ts`), sem bibliotecas |
| Imagens de demonstração | Geradas com IA no **Canva** |

### Variáveis de ambiente (`.env.example`)
- `ADMIN_PASSWORD`: senha do painel. **Em produção, sem ela ninguém entra** (não existe senha padrão).
- `SESSION_SECRET`: texto longo aleatório para assinar o cookie.
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET` (padrão `imoveis`). A chave `service_role` só é usada no servidor.

---

## 4. Estrutura de pastas e o papel de cada arquivo

```
app/
  page.tsx                      Página inicial: bairro + lista de imóveis + sobre
  imovel/[slug]/page.tsx        Página do imóvel (usa PropertyViewer)
  layout.tsx, globals.css       Layout raiz, fontes e todo o CSS (site + painel)
  not-found.tsx                 404 ("Imóvel não encontrado")
  uploads/[file]/route.ts       Serve fotos enviadas no modo local
  admin/login/page.tsx          Tela de login do painel
  admin/(painel)/layout.tsx     Barra do painel (Imóveis, Dados do site, Ver site, Sair)
  admin/(painel)/page.tsx       Lista de imóveis
  admin/(painel)/imoveis/[id]   Editor de imóvel ("novo" cria um)
  admin/(painel)/config         Formulário "Dados do site"
  api/admin/login|logout        Login e logout (cookie)
  api/admin/properties[/id]     CRUD de imóveis (GET/POST/PUT/DELETE)
  api/admin/settings            Ler e salvar os dados do site
  api/admin/upload              Upload de imagem (JPG/PNG/WEBP, até 8 MB)
  api/version                   Versão do conteúdo (tempo real e ping)
components/
  NeighborhoodMap.tsx           Mapa SVG do bairro, clicável, com mergulho de câmera
  PropertyViewer.tsx            Fachada → planta → cômodos, com transições
  PropertyGrid.tsx              Cards de imóveis com filtro Casa/Apartamento
  SiteHeader.tsx                Cabeçalho do site
  LiveRefresh.tsx               Confere /api/version a cada 8 s e atualiza a página
  admin/PropertyEditor.tsx      Editor completo (informações, imagens, cômodos, lote)
  admin/Uploaders.tsx           Envio de 1 imagem ou de várias, com reordenação
  admin/upload.ts               Reduz a foto no navegador (máx. 2400 px, JPEG 85%)
  admin/LotPicker.tsx           Escolha do lote no mapa
  admin/SettingsForm.tsx        Formulário dos dados do site
  admin/LogoutButton.tsx
lib/
  types.ts                      Tipos Property, Room, Settings, Hotspot
  map.ts                        Desenho do bairro: quarteirões, lotes (casa/prédio), ruas, praça, cores
  camera.ts                     Movimentos de câmera e troca de fotos em camadas
  auth.ts                       Cookie de sessão HMAC
  normalize.ts                  Validação e limpeza dos dados vindos do painel
  revalidate.ts                 Atualiza o site após salvar
  format.ts                     Preço em R$, slug, id, link do WhatsApp
  store/index.ts                Escolhe o armazenamento: Supabase se configurado, senão local
  store/local.ts                data/db.json + data/uploads (somente leitura se o disco não grava)
  store/supabase.ts             Tabelas properties/settings (jsonb) + bucket público
  store/defaults.ts             Dados do site padrão
middleware.ts                   Protege /admin e /api/admin
supabase/schema.sql             Cria as tabelas, RLS e o bucket "imoveis"
data/seed.json                  3 imóveis de demonstração (gerado por scripts/make-seed.mjs)
scripts/
  make-seed.mjs                 Gera data/seed.json
  seed-supabase.mjs             Envia os dados de demonstração ao Supabase
  backup-supabase.mjs           Exporta tudo para backups/dados.json
  restore-supabase.mjs          Restaura backups/dados.json no Supabase
.github/workflows/
  manter-ativo.yml              Ping diário no site (evita a pausa do Supabase gratuito)
  backup.yml                    Backup semanal commitado no repositório
netlify.toml                    Configuração de deploy no Netlify
public/demo/                    Imagens de demonstração (casa, apartamento, serraria/)
layout/                         PNGs em alta resolução da tela da planta (para a cliente)
```

---

## 5. Site público: como funciona

### 5.1 Página inicial: o bairro visto de cima
- Mapa ilustrado em **SVG** (`lib/map.ts` + `NeighborhoodMap.tsx`): 3×3 quarteirões, a praça no centro (lago e árvores), ruas com faixas e **50 lotes** (casas e prédios).
- Lotes **acinzentados** são vizinhança e não são clicáveis. Os lotes com imóvel à venda ficam **coloridos**, com brilho e um ponto pulsando.
- Ao passar o mouse aparece uma prévia com foto, título, preço e bairro. **Ao clicar, a câmera mergulha no lote** e abre o imóvel.
- Imóveis **vendidos** saem do mapa automaticamente.
- No celular, o mapa rola na horizontal.
- Abaixo do mapa: lista de cards com filtro Todos/Casas/Apartamentos, seção "Sobre" e contato (WhatsApp, e-mail, Instagram).

### 5.2 Página do imóvel: três telas com transições de câmera
1. **Fachada:** foto grande, título, preço, metragem e os botões "Explorar o imóvel por dentro" e "Agendar visita" (WhatsApp com mensagem pronta).
2. **Visão panorâmica:** planta 3D isométrica com **pontos clicáveis por cômodo**, e ao lado a ficha (preço, área, quartos, banheiros, vagas, lista de cômodos, descrição, destaques e "Tenho interesse").
3. **Cômodo em tela cheia:** fotos com setas e as teclas ← → (Esc volta), atalhos para os outros cômodos e um **minimapa** da planta com a posição atual. Fotos verticais aparecem inteiras, com a própria foto desfocada nas laterais.

**Transições (`lib/camera.ts`), sem cortes secos:** mergulho do mapa até pousar na fachada; da fachada para a planta, com a câmera atravessando a foto; da planta, zoom no ponto exato do cômodo até entrar na foto; o recuo inverso para voltar. Entre fotos, a atual cresce e desfoca enquanto a próxima se assenta, e a foto parada tem um zoom lento contínuo (Ken Burns). Com "reduzir movimento" ativo, tudo vira um esmaecimento curto.

### 5.3 Tempo real
Salvar no painel revalida o site na hora. Quem está com o site aberto vê a mudança em até cerca de 8 s, sem recarregar (`LiveRefresh` + `/api/version`). **Testado:** uma casa nova apareceu colorida no mapa numa aba aberta.

---

## 6. Painel `/admin` (o que a corretora usa)

- **Login** com senha única. Sessão de 30 dias. A API devolve 401 sem login.
- **Lista de imóveis:** status (no site ou rascunho, reservado, vendido), lote do mapa, número de cômodos, botões Ver e Editar.
- **Editor de imóvel**, em quatro passos:
  1. **Informações:** título, tipo, preço (vazio vira "Sob consulta"), bairro, endereço, área, quartos, banheiros, vagas, situação, descrição e destaques (um por linha).
  2. **Imagens principais:** foto de capa e **visão panorâmica** (planta 3D, maquete ou foto de cima). Aceita arrastar e soltar.
  3. **Cômodos:** nome, descrição, várias fotos (a primeira é a capa, dá para reordenar) e **clique na planta para marcar o ponto do cômodo**.
  4. **Lugar no mapa:** escolhe o lote que fica colorido. Casas só em lotes de casa e apartamentos só em prédios, e um lote ocupado fica bloqueado.
  - Barra fixa com "Mostrar no site", Salvar e Excluir. Avisa se houver alterações não salvas.
- **Dados do site:** nome, CRECI, WhatsApp, e-mail, Instagram e os textos da página inicial e do "Sobre".
- As fotos são reduzidas no navegador antes do envio (de 5–15 MB para cerca de 400 KB).

**Teste de ponta a ponta feito** com Playwright: login (senha errada e certa), criar imóvel, enviar capa, planta e 2 fotos, marcar o ponto, escolher lote, publicar, atualização ao vivo no site, excluir e bloqueio da API sem login. Tudo passou.

---

## 7. Modelo de dados (`lib/types.ts`)

```ts
Property {
  id, slug, title, type: "casa" | "apartamento",
  status: "disponivel" | "reservado" | "vendido", published: boolean,
  price, neighborhood, address, area, bedrooms, bathrooms, parking,
  description, highlights: string[],
  cover: string | null,          // foto de capa
  plan: string | null,           // visão panorâmica / planta 3D
  rooms: Room[],
  lotId: string | null,          // lote do mapa (ex.: "D3", "B1")
  createdAt, updatedAt
}
Room { id, name, description, photos: string[], hotspot: { x, y } | null }  // x e y em % da planta
Settings { brokerName, creci, whatsapp, email, instagram, city, heroTitle, heroSubtitle, about, updatedAt }
```

**No Supabase:** tabelas `properties (id, data jsonb, created_at, updated_at)` e `settings (id=1, data jsonb)`, com RLS ativado (só o servidor acessa) e bucket público `imoveis`.

---

## 8. Imóveis cadastrados (demonstração)

| Imóvel | Lote | Observações |
|---|---|---|
| **Casa Jardim das Acácias** | D3 | R$ 1.290.000, 210 m², 3 quartos. Imagens **100% geradas por IA** (fictícia) |
| **Apartamento Vista Parque** | F1 | R$ 780.000, 86 m², 2 quartos. Imagens **100% geradas por IA** (fictício) |
| **Apartamento na Serraria (Diadema)** | B1 | **Imóvel real** da cliente. Preço "Sob consulta"; área, quartos e vagas **não informados** (a preencher). Aceita financiamento bancário |

### Detalhes do Apartamento na Serraria
- **Origem:** prints de um anúncio no celular ("Vendendo apartamento em Serraria Diadema. Aceita financiamento bancário…").
- **Fotos tratadas sem IA** (ImageMagick): recorte da interface do celular, redução de ruído, correção de luz e cor, nitidez e ampliação em 2×. Não foram "embelezadas" com IA, para não enganar o comprador.
- **Cômodos:** Sala (das duas fotos iguais, ficou a primeira), Cozinha (**só a foto 2**, a pedido, porque as outras eram iguais), Circulação (corredor **recortado para tirar uma pessoa e um cachorro**) e Quarto.
- **Capa:** a foto da sala inteira, sobre um fundo desfocado da própria foto.
- **Planta 3D ilustrativa** gerada no Canva a partir das fotos (piso xadrez, parede azul com cortina vermelha, cozinha amarela e preta, corredor cinza, quarto amarelo). **Não é a planta oficial.** Foi corrigida depois de dois comentários (havia uma porta solta no meio e a sala estava sem passagem). Ainda há uma leve mancha no piso do corredor.
- **Ficou de fora:** a foto da churrasqueira do condomínio, porque tem **marca d'água de outro site de anúncios**.

---

## 9. Imagens e Canva

- **Contas usadas:** Canva conectado (geração de imagens, designs e exportação). A conta OpenAI **está sem créditos**.
- **Como baixar em alta resolução:** o Canva só devolve miniaturas, então as imagens geradas são colocadas num design 16:9 de 1 página por imagem e exportadas em JPG 1920 px.
- **Designs criados no Canva:**
  - Tela inicial do site, editável, para mostrar à cliente: https://canva.link/6yl0ws607gvxign. Ajuste pendente: o texto "A venda" precisa de crase, "À venda".
  - Primeira tentativa em branco, "Website da Josy Imóveis": pode apagar.
  - Vários designs auxiliares de exportação das fotos e plantas.
- **Rede:** `www.canva.com` foi liberado no ambiente cloud (Default) para permitir o envio de arquivos.

---

## 10. Infraestrutura e custos (decisão: custo zero)

- **Supabase gratuito** (confirmar em supabase.com/pricing, os limites mudam): cerca de 500 MB de banco, 1 GB de arquivos e 5 GB de tráfego por mês. O banco nunca enche; as fotos cabem em uns 100 imóveis; o tráfego dá umas mil visitas completas por mês.
  - **A cliente nunca mexe no Supabase:** ela usa só o `/admin`.
  - **Pausa por inatividade (cerca de 7 dias):** resolvida pelo workflow `manter-ativo.yml`, um ping diário em `SITE_URL/api/version`. Precisa da variável `SITE_URL` em Actions → Variables.
  - **Sem backup no plano gratuito:** resolvido pelo `backup.yml`, que roda toda segunda, salva `backups/dados.json` no repositório e usa os secrets `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`. A restauração é feita com `scripts/restore-supabase.mjs`.
- **Hospedagem:** subdomínio gratuito, sem domínio próprio (ex.: `josyimoveis.vercel.app` ou `.netlify.app`, como o projeto anterior `iceclub.vercel.app`). O Netlify gratuito permite uso comercial; a Vercel Hobby é só para uso pessoal.
- **Sem Supabase em produção**, o site entra em **modo somente leitura** com os dados de demonstração: o site abre, mas o painel não consegue salvar.
- **Recomendação:** criar as contas (Supabase e hospedagem) **no e-mail da cliente**, com o desenvolvedor como membro.

---

## 11. Como rodar e publicar

```bash
npm install
cp .env.example .env.local   # defina ADMIN_PASSWORD
npm run dev                  # site em http://localhost:3000, painel em /admin
```
Sem Supabase, a senha local padrão é `admin` (só em desenvolvimento). Para recomeçar os dados, apague `data/db.json`.

**Publicar:**
1. Criar o projeto no Supabase e rodar `supabase/schema.sql` no SQL Editor.
2. Importar o repositório na Vercel ou no Netlify e configurar `ADMIN_PASSWORD`, `SESSION_SECRET`, `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`.
3. (Opcional) Levar os dados de demonstração: `SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed-supabase.mjs`. Atenção: as imagens de `/demo/...` continuam servidas pelo próprio site.
4. No GitHub, criar a variável `SITE_URL` e os secrets `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`.

---

## 12. Pendências e próximos passos

- [ ] Criar o Supabase e a hospedagem (contas no e-mail da cliente) e fazer o primeiro deploy
- [ ] Configurar no GitHub a variável `SITE_URL` e os secrets do Supabase (ping e backup)
- [ ] Preencher os dados reais: nome, CRECI, WhatsApp, e-mail e Instagram (em "Dados do site")
- [ ] Apartamento na Serraria: preço, área, quartos, banheiros, vagas e, se existir, a planta oficial
- [ ] Trocar ou remover os imóveis fictícios (Casa Jardim das Acácias e Apartamento Vista Parque) antes de ir ao ar
- [ ] Opcional: refazer a planta da Serraria sem a mancha no corredor
- [ ] Opcional: foto própria da área de lazer do condomínio (sem marca d'água)
- [ ] Canva: corrigir "A venda" para "À venda" e apagar o design em branco
- [ ] **Figma:** as ferramentas de escrita do Figma (`use_figma`, `create_new_file`, `generate_figma_design`) estavam bloqueadas e **acabaram de ficar disponíveis**. Dá para mandar a tela inicial ou a da planta para o Figma com camadas editáveis
- [ ] Mapeamento do projeto no **Obsidian** (pedido do usuário; ainda não feito por falta de acesso ao computador)

---

## 13. Sugestão de estrutura para o Obsidian

Um cofre `Josy Imóveis/` com notas ligadas por `[[links]]`:
- `00 Início` (índice, com links para todas as notas)
- `Projeto/Visão geral`, `Projeto/Cliente e orçamento`, `Projeto/Decisões`, `Projeto/Pendências`
- `Site/Página inicial - Bairro`, `Site/Página do imóvel`, `Site/Transições de câmera`, `Site/Tempo real`
- `Painel/Login`, `Painel/Editor de imóvel`, `Painel/Dados do site`
- `Dados/Modelo de dados`, `Dados/Armazenamento (local x Supabase)`, `Dados/Mapa do bairro e lotes`
- `Infra/Supabase gratuito`, `Infra/Hospedagem`, `Infra/Ping e backup`, `Infra/Variáveis de ambiente`
- `Imóveis/Casa Jardim das Acácias`, `Imóveis/Apartamento Vista Parque`, `Imóveis/Apartamento na Serraria`
- `Código/Mapa de arquivos` (seção 4 deste resumo)
- `Mapa do projeto.canvas` (Canvas visual ligando site, painel, dados e infra)
