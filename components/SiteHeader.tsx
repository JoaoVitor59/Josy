import Link from "next/link";
import type { Settings } from "@/lib/types";
import { whatsappLink } from "@/lib/format";

export default function SiteHeader({ settings }: { settings: Settings }) {
  return (
    <header className="site-header">
      <div className="container">
        <Link href="/" className="brand">
          <strong>{settings.brokerName}</strong>
          <small>{settings.creci}</small>
        </Link>
        <nav className="nav">
          <a href="/#imoveis" className="hide-sm">Imóveis</a>
          <a href="/#sobre" className="hide-sm">Sobre</a>
          {settings.whatsapp && (
            <a className="btn btn-gold btn-sm" href={whatsappLink(settings.whatsapp, "Olá! Vim pelo site e gostaria de falar sobre imóveis.")} target="_blank" rel="noopener">
              Falar no WhatsApp
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
