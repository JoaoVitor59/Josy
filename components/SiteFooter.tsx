import type { Settings } from "@/lib/types";
import { phoneLabel, whatsappLink } from "@/lib/format";

export default function SiteFooter({ settings }: { settings: Settings }) {
  return (
    <footer className="ftr" id="contato">
      <div className="wrap ftr-grid">
        <div>
          <strong className="ftr-name">{settings.brokerName}</strong>
          <p>{settings.about}</p>
        </div>
        <div className="ftr-links">
          <b>Contato</b>
          {settings.whatsapp && (
            <a href={whatsappLink(settings.whatsapp, "Olá! Vim pelo site.")} target="_blank" rel="noopener">WhatsApp {phoneLabel(settings.whatsapp)}</a>
          )}
          {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
          {settings.instagram && (
            <a href={`https://instagram.com/${settings.instagram.replace("@", "")}`} target="_blank" rel="noopener">{settings.instagram}</a>
          )}
        </div>
      </div>
      <div className="wrap ftr-bottom">
        © {new Date().getFullYear()} {settings.brokerName}
        {settings.creci ? ` · ${settings.creci}` : ""}
      </div>
    </footer>
  );
}
