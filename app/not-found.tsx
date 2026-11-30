import Link from "next/link";

export default function NotFound() {
  return (
    <main className="nf">
      <div>
        <h1>Imóvel não encontrado</h1>
        <p>Ele pode ter sido vendido ou retirado do site.</p>
        <Link className="btn btn-dark" href="/">Ver todos os imóveis</Link>
      </div>
    </main>
  );
}
