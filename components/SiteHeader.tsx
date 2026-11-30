import Link from "next/link";
import type { Settings } from "@/lib/types";
import { whatsappLink } from "@/lib/format";

export default function SiteHeader({ settings, q = "" }: { settings: Settings; q?: string }) {
  return (
    <header className="hdr">
      <div className="wrap hdr-top">
        <Link href="/" className="logo" aria-label={`${settings.brokerName}, página inicial`}>
          <span className="logo-mark">{settings.brokerName.split(" ")[0]}</span>
          <span className="logo-sub">{settings.brokerName.split(" ").slice(1).join(" ") || "Imóveis"}</span>
        </Link>
        <form className="search" action="/" role="search">
          <input name="q" defaultValue={q} placeholder="Buscar por bairro, cidade ou tipo de imóvel" aria-label="Buscar imóveis" />
          <button aria-label="Buscar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </button>
        </form>
        {settings.whatsapp && (
          <a className="hdr-wa" href={whatsappLink(settings.whatsapp, "Olá! Vim pelo site e gostaria de falar sobre imóveis.")} target="_blank" rel="noopener">
            Falar no WhatsApp
          </a>
        )}
      </div>
      <nav className="wrap hdr-nav" aria-label="Categorias">
        <Link href="/">Todos os imóveis</Link>
        <Link href="/?tipo=apartamento">Apartamentos</Link>
        <Link href="/?tipo=casa">Casas</Link>
        <Link href="/?tipo=terreno">Terrenos</Link>
        <a href="#contato">Contato</a>
      </nav>
    </header>
  );
}
