import Link from "next/link";
import LogoutButton from "@/components/admin/LogoutButton";
import { usingSupabase } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin">
      <div className="admin-bar">
        <div className="container">
          <strong>Painel</strong>
          <nav>
            <Link href="/admin">Imóveis</Link>
            <Link href="/admin/config">Dados do site</Link>
            <a href="/" target="_blank" rel="noopener">Ver site ↗</a>
            <LogoutButton />
          </nav>
        </div>
      </div>
      {!usingSupabase && process.env.NODE_ENV === "production" && (
        <div style={{ background: "#fbf0d5", color: "#8a6510", padding: "10px 16px", fontSize: 14, textAlign: "center" }}>
          Modo local: configure o Supabase para as alterações ficarem salvas em produção.
        </div>
      )}
      <main className="admin-main container">{children}</main>
    </div>
  );
}
