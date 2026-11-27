import NeighborhoodMap, { type MapListing } from "@/components/NeighborhoodMap";
import PropertyGrid from "@/components/PropertyGrid";
import SiteHeader from "@/components/SiteHeader";
import LiveRefresh from "@/components/LiveRefresh";
import { contentVersion, publishedProperties, store } from "@/lib/store";
import { whatsappLink } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [settings, props, version] = await Promise.all([store.getSettings(), publishedProperties(), contentVersion()]);

  const mapListings: MapListing[] = props
    .filter((p) => p.lotId && p.status !== "vendido")
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      price: p.price,
      cover: p.cover,
      neighborhood: p.neighborhood,
      status: p.status,
      lotId: p.lotId!,
    }));

  const cards = props.map(({ slug, title, type, status, price, cover, neighborhood, area, bedrooms, bathrooms, parking }) => ({
    slug, title, type, status, price, cover, neighborhood, area, bedrooms, bathrooms, parking,
  }));

  return (
    <>
      <LiveRefresh initial={version} />
      <SiteHeader settings={settings} />

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">{settings.city}</div>
            <h1>{settings.heroTitle}</h1>
            <p className="lead">{settings.heroSubtitle}</p>
            <div className="legend">
              <span><i style={{ background: "#e07a4f" }} /> À venda: clique para visitar</span>
              <span><i style={{ background: "#4a515d" }} /> Vizinhança</span>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 26, flexWrap: "wrap" }}>
              <a href="#imoveis" className="btn btn-gold">Ver todos os imóveis</a>
            </div>
          </div>
          <NeighborhoodMap listings={mapListings} />
        </div>
      </section>

      <section className="section" id="imoveis">
        <div className="container">
          <PropertyGrid items={cards} />
        </div>
      </section>

      <section className="section" id="sobre" style={{ paddingTop: 20 }}>
        <div className="container about">
          <div>
            <div className="eyebrow">Sobre</div>
            <h2 style={{ fontSize: "clamp(28px,3.4vw,40px)", margin: "10px 0 14px" }}>{settings.brokerName}</h2>
            <p>{settings.about}</p>
          </div>
          <div className="contact-card">
            <h3 style={{ fontSize: 22 }}>Vamos conversar?</h3>
            {settings.whatsapp && (
              <a className="btn btn-gold" href={whatsappLink(settings.whatsapp, "Olá! Vim pelo site.")} target="_blank" rel="noopener">
                Chamar no WhatsApp
              </a>
            )}
            {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
            {settings.instagram && (
              <a href={`https://instagram.com/${settings.instagram.replace("@", "")}`} target="_blank" rel="noopener">
                {settings.instagram}
              </a>
            )}
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <span>© {new Date().getFullYear()} {settings.brokerName} · {settings.creci}</span>
          <span>Imagens meramente ilustrativas quando indicado.</span>
        </div>
      </footer>
    </>
  );
}
