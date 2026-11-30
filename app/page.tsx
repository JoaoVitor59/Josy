import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ListingCard from "@/components/ListingCard";
import LiveRefresh from "@/components/LiveRefresh";
import { contentVersion, publishedProperties, store } from "@/lib/store";
import { TYPE_LABEL, TYPE_PLURAL, type Property, type PropertyType } from "@/lib/types";

export const dynamic = "force-dynamic";

type Search = { q?: string; tipo?: string; cidade?: string };

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function matches(p: Property, q: string) {
  if (!q) return true;
  const hay = fold([p.title, p.neighborhood, p.city, p.address, p.description, TYPE_LABEL[p.type], TYPE_PLURAL[p.type], ...p.highlights].join(" "));
  return fold(q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}

/** Monta o link mantendo os outros filtros. */
function href(cur: Search, patch: Partial<Search>) {
  const next = { ...cur, ...patch };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(next)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `/?${s}` : "/";
}

export default async function Home({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const cur: Search = { q: sp.q?.trim() || undefined, tipo: sp.tipo || undefined, cidade: sp.cidade || undefined };
  const [settings, all, version] = await Promise.all([store.getSettings(), publishedProperties(), contentVersion()]);

  // vendidos vão para o fim da lista
  const rank = (p: Property) => (p.status === "vendido" ? 2 : p.status === "reservado" ? 1 : 0);
  const searched = all.filter((p) => matches(p, cur.q ?? "")).sort((a, b) => rank(a) - rank(b));
  const byType = searched.filter((p) => !cur.cidade || p.city === cur.cidade);
  const byCity = searched.filter((p) => !cur.tipo || p.type === cur.tipo);
  const list = byType.filter((p) => !cur.tipo || p.type === cur.tipo);

  const typeCounts = (Object.keys(TYPE_LABEL) as PropertyType[])
    .map((t) => ({ t, n: byType.filter((p) => p.type === t).length }))
    .filter((x) => x.n > 0);
  const cityCounts = [...new Set(byCity.map((p) => p.city).filter(Boolean))]
    .map((c) => ({ c, n: byCity.filter((p) => p.city === c).length }))
    .sort((a, b) => b.n - a.n || a.c.localeCompare(b.c));

  const heading = cur.q
    ? `Resultados para “${cur.q}”`
    : cur.tipo
      ? `${TYPE_PLURAL[cur.tipo as PropertyType] ?? "Imóveis"} à venda${cur.cidade ? ` em ${cur.cidade}` : ""}`
      : cur.cidade
        ? `Imóveis à venda em ${cur.cidade}`
        : "Imóveis à venda";
  const filtered = Boolean(cur.q || cur.tipo || cur.cidade);

  return (
    <>
      <LiveRefresh initial={version} />
      <SiteHeader settings={settings} q={cur.q} />

      {!filtered && (
        <section className="banner">
          <div className="wrap banner-in">
            <span className="banner-eyebrow">{settings.city}</span>
            <h1>{settings.heroTitle}</h1>
            <p>{settings.heroSubtitle}</p>
          </div>
        </section>
      )}

      <main className="wrap results">
        <aside className="filters" aria-label="Filtros">
          <div className="filters-head">
            <h2>{heading}</h2>
            <span className="muted">{list.length} {list.length === 1 ? "resultado" : "resultados"}</span>
          </div>

          {filtered && (
            <div className="applied">
              {cur.q && <Link href={href(cur, { q: undefined })} className="applied-chip">“{cur.q}” ✕</Link>}
              {cur.tipo && <Link href={href(cur, { tipo: undefined })} className="applied-chip">{TYPE_PLURAL[cur.tipo as PropertyType] ?? cur.tipo} ✕</Link>}
              {cur.cidade && <Link href={href(cur, { cidade: undefined })} className="applied-chip">{cur.cidade} ✕</Link>}
              <Link href="/" className="applied-clear">Limpar filtros</Link>
            </div>
          )}

          {typeCounts.length > 0 && (
            <div className="filter-group">
              <h3>Tipo de imóvel</h3>
              {typeCounts.map(({ t, n }) => (
                <Link key={t} href={href(cur, { tipo: cur.tipo === t ? undefined : t })} className={cur.tipo === t ? "on" : ""}>
                  {TYPE_PLURAL[t]} <span>({n})</span>
                </Link>
              ))}
            </div>
          )}
          {cityCounts.length > 0 && (
            <div className="filter-group">
              <h3>Cidade</h3>
              {cityCounts.map(({ c, n }) => (
                <Link key={c} href={href(cur, { cidade: cur.cidade === c ? undefined : c })} className={cur.cidade === c ? "on" : ""}>
                  {c} <span>({n})</span>
                </Link>
              ))}
            </div>
          )}
        </aside>

        <section className="grid-area" aria-label="Lista de imóveis">
          {list.length === 0 ? (
            <div className="empty">
              <b>Não encontramos imóveis com esses filtros.</b>
              <p>Tente buscar com outras palavras ou <Link href="/">veja todos os imóveis</Link>.</p>
            </div>
          ) : (
            <div className="grid">
              {list.map((p) => <ListingCard key={p.id} p={p} />)}
            </div>
          )}
        </section>
      </main>

      <SiteFooter settings={settings} />
    </>
  );
}
