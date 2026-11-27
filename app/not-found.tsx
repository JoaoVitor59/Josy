import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center", padding: 16 }}>
      <div>
        <h1 style={{ fontSize: 40 }}>Imóvel não encontrado</h1>
        <p style={{ color: "var(--muted)" }}>Ele pode ter sido vendido ou retirado do site.</p>
        <Link className="btn btn-gold" href="/">Voltar ao bairro</Link>
      </div>
    </main>
  );
}
