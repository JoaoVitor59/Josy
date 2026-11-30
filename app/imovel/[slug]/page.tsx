import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Gallery from "@/components/Gallery";
import ListingCard, { financing, specsOf } from "@/components/ListingCard";
import LiveRefresh from "@/components/LiveRefresh";
import { contentVersion, propertyBySlug, publishedProperties, store } from "@/lib/store";
import { formatPrice, galleryOf, placeOf, whatsappLink } from "@/lib/format";
import { STATUS_LABEL, TYPE_LABEL, TYPE_PLURAL } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await propertyBySlug((await params).slug);
  if (!p || !p.published) return { title: "Imóvel não encontrado" };
  return {
    title: `${p.title} — ${formatPrice(p.price)}`,
    description: p.description.slice(0, 160),
    openGraph: p.cover ? { images: [p.cover] } : undefined,
  };
}

export default async function PropertyPage({ params }: Props) {
  const slug = (await params).slug;
  const [p, settings, version, all] = await Promise.all([propertyBySlug(slug), store.getSettings(), contentVersion(), publishedProperties()]);
  if (!p || !p.published) notFound();

  const photos = galleryOf(p);
  const specs = specsOf(p);
  const place = placeOf(p);
  const others = all.filter((x) => x.id !== p.id && x.status !== "vendido").slice(0, 4);
  const wa = (msg: string) => whatsappLink(settings.whatsapp, msg);

  const rows: [string, string][] = [
    ["Tipo de imóvel", TYPE_LABEL[p.type]],
    ["Situação", STATUS_LABEL[p.status]],
    ["Bairro", p.neighborhood],
    ["Cidade", p.city],
    ["Endereço", p.address],
    ["Área", p.area > 0 ? `${p.area} m²` : ""],
    ["Quartos", p.bedrooms > 0 ? String(p.bedrooms) : ""],
    ["Banheiros", p.bathrooms > 0 ? String(p.bathrooms) : ""],
    ["Vagas de garagem", p.parking > 0 ? String(p.parking) : ""],
    ["Financiamento bancário", financing(p) ? "Aceita" : ""],
  ];

  return (
    <>
      <LiveRefresh initial={version} />
      <SiteHeader settings={settings} />

      <main className="wrap detail-wrap">
        <nav className="crumbs" aria-label="Você está em">
          <Link href="/">Início</Link>
          <span>›</span>
          <Link href={`/?tipo=${p.type}`}>{TYPE_PLURAL[p.type]}</Link>
          {p.city && (
            <>
              <span>›</span>
              <Link href={`/?tipo=${p.type}&cidade=${encodeURIComponent(p.city)}`}>{p.city}</Link>
            </>
          )}
        </nav>

        <article className="detail">
          <div className="detail-main">
            <Gallery photos={photos} title={p.title} />

            <section className="block">
              <h2>Características do imóvel</h2>
              <table className="specs">
                <tbody>
                  {rows.filter(([, v]) => v).map(([k, v]) => (
                    <tr key={k}><th>{k}</th><td>{v}</td></tr>
                  ))}
                </tbody>
              </table>
            </section>

            {p.highlights.length > 0 && (
              <section className="block">
                <h2>Destaques</h2>
                <ul className="hl">
                  {p.highlights.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </section>
            )}

            {p.description && (
              <section className="block">
                <h2>Descrição</h2>
                <p className="desc">{p.description}</p>
              </section>
            )}
          </div>

          <aside className="buybox">
            <span className="muted small">{TYPE_LABEL[p.type]} · {p.status === "disponivel" ? "À venda" : STATUS_LABEL[p.status]}</span>
            <h1>{p.title}</h1>
            <div className="bb-price">{formatPrice(p.price)}</div>
            {specs.length > 0 && <div className="bb-specs">{specs.join(" | ")}</div>}
            {place && (
              <div className="bb-place">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>
                {place}
              </div>
            )}
            {financing(p) && <div className="bb-ok">✓ Aceita financiamento bancário</div>}

            {settings.whatsapp && p.status !== "vendido" && (
              <div className="bb-actions">
                <a className="btn btn-dark" href={wa(`Olá! Tenho interesse no imóvel "${p.title}" e gostaria de agendar uma visita.`)} target="_blank" rel="noopener">
                  Agendar visita
                </a>
                <a className="btn btn-line" href={wa(`Olá! Vi o imóvel "${p.title}" no site e tenho uma dúvida.`)} target="_blank" rel="noopener">
                  Fazer uma pergunta
                </a>
              </div>
            )}
            {p.status === "vendido" && <div className="bb-sold">Este imóvel já foi vendido.</div>}

            <div className="seller">
              <span className="muted small">Corretora responsável</span>
              <b>{settings.brokerName}</b>
              {settings.creci && <span className="small">{settings.creci}</span>}
              <span className="small muted">Atendimento direto pelo WhatsApp</span>
            </div>
          </aside>
        </article>

        {others.length > 0 && (
          <section className="others">
            <h2>Veja também</h2>
            <div className="grid grid-4">
              {others.map((o) => <ListingCard key={o.id} p={o} />)}
            </div>
          </section>
        )}
      </main>

      <SiteFooter settings={settings} />
    </>
  );
}
