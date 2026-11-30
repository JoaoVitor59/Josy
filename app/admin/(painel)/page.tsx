import Link from "next/link";
import { store } from "@/lib/store";
import { formatPrice } from "@/lib/format";
import { STATUS_LABEL, TYPE_LABEL } from "@/lib/types";

export default async function AdminHome() {
  const list = await store.listProperties();
  return (
    <>
      <div className="a-head">
        <div>
          <h1>Imóveis</h1>
          <p style={{ margin: "4px 0 0", color: "#6b6f78", fontSize: 14 }}>
            {list.length} cadastrado(s) · {list.filter((p) => p.published).length} no site
          </p>
        </div>
        <Link href="/admin/imoveis/novo" className="btn btn-gold">+ Novo imóvel</Link>
      </div>
      {list.length === 0 ? (
        <div className="a-card" style={{ textAlign: "center", color: "#6b6f78" }}>
          Nenhum imóvel ainda. Clique em <b>+ Novo imóvel</b> para começar.
        </div>
      ) : (
        <div className="a-list">
          {list.map((p) => (
            <div key={p.id} className="a-row">
              {p.cover ? <img src={p.cover} alt="" /> : <div className="ph" />}
              <div>
                <h3>
                  {p.title}
                  <span className={`pill ${p.published ? "on" : ""}`}>{p.published ? "No site" : "Rascunho"}</span>
                  {p.status !== "disponivel" && (
                    <span className={`pill ${p.status === "vendido" ? "bad" : "warn"}`}>{STATUS_LABEL[p.status]}</span>
                  )}
                </h3>
                <small>
                  {TYPE_LABEL[p.type]} · {formatPrice(p.price)}
                  {p.city ? ` · ${p.city}` : ""} · {p.rooms.reduce((n, r) => n + r.photos.length, 0)} foto(s)
                </small>
              </div>
              <div className="a-actions">
                {p.published && (
                  <a className="btn btn-sm" href={`/imovel/${p.slug}`} target="_blank" rel="noopener">Ver</a>
                )}
                <Link className="btn btn-sm btn-gold" href={`/admin/imoveis/${p.id}`}>Editar</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
