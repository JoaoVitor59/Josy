"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Property, Settings } from "@/lib/types";
import { STATUS_LABEL, TYPE_LABEL } from "@/lib/types";
import { formatPrice, whatsappLink } from "@/lib/format";

type View = { kind: "cover" } | { kind: "plan" } | { kind: "room"; index: number; photo: number };

export default function PropertyViewer({ p, settings }: { p: Property; settings: Settings }) {
  const rooms = p.rooms.filter((r) => r.photos.length > 0);
  const hasPlan = !!p.plan;
  const [view, setView] = useState<View>(p.cover ? { kind: "cover" } : hasPlan ? { kind: "plan" } : { kind: "cover" });

  const openRoom = useCallback((index: number) => setView({ kind: "room", index, photo: 0 }), []);
  const room = view.kind === "room" ? rooms[view.index] : null;

  const step = useCallback(
    (d: number) => {
      if (view.kind !== "room" || !room) return;
      const next = view.photo + d;
      if (next >= 0 && next < room.photos.length) return setView({ ...view, photo: next });
      // passa para o próximo/anterior cômodo
      const ri = (view.index + d + rooms.length) % rooms.length;
      setView({ kind: "room", index: ri, photo: d > 0 ? 0 : rooms[ri].photos.length - 1 });
    },
    [view, room, rooms],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setView((v) => (v.kind === "room" ? (hasPlan ? { kind: "plan" } : { kind: "cover" }) : { kind: "cover" }));
      if (view.kind === "room" && e.key === "ArrowRight") step(1);
      if (view.kind === "room" && e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, step, hasPlan]);

  // pré-carrega as fotos dos cômodos
  useEffect(() => {
    rooms.forEach((r) => r.photos.slice(0, 1).forEach((src) => ((new Image()).src = src)));
  }, [rooms]);

  const wa = settings.whatsapp
    ? whatsappLink(settings.whatsapp, `Olá! Tenho interesse no imóvel "${p.title}" que vi no site.`)
    : null;

  const facts = (
    <>
      {p.area > 0 && <span><b>{p.area}</b> m²</span>}
      {p.bedrooms > 0 && <span><b>{p.bedrooms}</b> quartos</span>}
      {p.bathrooms > 0 && <span><b>{p.bathrooms}</b> banheiros</span>}
      {p.parking > 0 && <span><b>{p.parking}</b> vagas</span>}
    </>
  );

  return (
    <main className="viewer">
      <div className="viewer-top">
        {view.kind === "cover" ? (
          <Link href="/" className="btn btn-sm" style={{ background: "rgba(0,0,0,.45)" }}>← Voltar ao bairro</Link>
        ) : view.kind === "plan" ? (
          <button className="btn btn-sm" onClick={() => setView({ kind: "cover" })}>← Fachada</button>
        ) : (
          <button className="btn btn-sm" style={{ background: "rgba(0,0,0,.45)" }} onClick={() => setView(hasPlan ? { kind: "plan" } : { kind: "cover" })}>
            ← {hasPlan ? "Voltar à planta" : "Voltar"}
          </button>
        )}
        <span style={{ fontFamily: "var(--serif)", fontSize: 18, color: view.kind === "plan" ? "#1d1f24" : "#fff" }}>
          {settings.brokerName}
        </span>
      </div>

      {/* 1. Fachada / vista aérea */}
      <section className="stage stage-cover" data-on={view.kind === "cover"} aria-hidden={view.kind !== "cover"}>
        {p.cover && <img src={p.cover} alt={`Fachada de ${p.title}`} />}
        <div className="cover-info">
          <div className="eyebrow">
            {TYPE_LABEL[p.type]}
            {p.neighborhood && ` · ${p.neighborhood}`}
            {p.status !== "disponivel" && ` · ${STATUS_LABEL[p.status]}`}
          </div>
          <h1>{p.title}</h1>
          <div className="price">{formatPrice(p.price)}</div>
          <div className="facts">{facts}</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {(hasPlan || rooms.length > 0) && (
              <button className="btn btn-gold" onClick={() => (hasPlan ? setView({ kind: "plan" }) : openRoom(0))}>
                Explorar o imóvel por dentro →
              </button>
            )}
            {wa && <a className="btn" href={wa} target="_blank" rel="noopener">Agendar visita</a>}
          </div>
        </div>
      </section>

      {/* 2. Visão panorâmica com pontos clicáveis */}
      {hasPlan && (
        <section className="stage stage-plan" data-on={view.kind === "plan"} aria-hidden={view.kind !== "plan"}>
          <div className="plan-area">
            <div className="plan-box labels">
              <img src={p.plan!} alt={`Visão panorâmica de ${p.title}`} />
              {rooms.map((r, i) =>
                r.hotspot ? (
                  <button
                    key={r.id}
                    className="hotspot"
                    style={{ left: `${r.hotspot.x}%`, top: `${r.hotspot.y}%` }}
                    onClick={() => openRoom(i)}
                    aria-label={`Ver ${r.name}`}
                  >
                    <span className="dot" />
                    <span className="label">{r.name}</span>
                  </button>
                ) : null,
              )}
            </div>
          </div>
          <aside className="plan-side">
            <div className="eyebrow" style={{ color: "#a07a2c" }}>{TYPE_LABEL[p.type]}</div>
            <h2 style={{ marginTop: 6 }}>{p.title}</h2>
            {p.address && <p style={{ color: "#666", margin: "6px 0 0", fontSize: 14 }}>{p.address}</p>}
            <div className="price-box">
              <small style={{ display: "block", color: "#aaa", fontSize: 12 }}>{STATUS_LABEL[p.status]}</small>
              <b>{formatPrice(p.price)}</b>
            </div>
            <div className="spec-grid">
              <span><b>{p.area || "—"} m²</b>Área</span>
              <span><b>{p.bedrooms}</b>Quartos</span>
              <span><b>{p.bathrooms}</b>Banheiros</span>
              <span><b>{p.parking}</b>Vagas</span>
            </div>
            {rooms.length > 0 && (
              <>
                <h3 style={{ fontFamily: "var(--sans)", fontSize: 14, fontWeight: 600 }}>Clique num cômodo</h3>
                <div className="room-list">
                  {rooms.map((r, i) => (
                    <button key={r.id} onClick={() => openRoom(i)}>
                      <img src={r.photos[0]} alt="" loading="lazy" />
                      <span>{r.name}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
            {p.description && <p className="desc">{p.description}</p>}
            {p.highlights.length > 0 && (
              <ul className="highlights">
                {p.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
            )}
            {wa && (
              <a className="btn btn-gold" style={{ width: "100%", marginTop: 12 }} href={wa} target="_blank" rel="noopener">
                Tenho interesse
              </a>
            )}
          </aside>
        </section>
      )}

      {/* 3. Cômodo em tela cheia */}
      <section className="stage stage-room" data-on={view.kind === "room"} aria-hidden={view.kind !== "room"}>
        {room && view.kind === "room" && (
          <>
            <div className="room-photo" key={`${room.id}-${view.photo}`}>
              <img src={room.photos[view.photo]} alt={`${room.name} — foto ${view.photo + 1}`} />
            </div>
            <div className="photo-arrows">
              <button onClick={() => step(-1)} aria-label="Anterior">‹</button>
              <button onClick={() => step(1)} aria-label="Próxima">›</button>
            </div>
            <div className="room-caption">
              <div className="eyebrow">{p.title}</div>
              <h2>{room.name}</h2>
              {room.description && <p>{room.description}</p>}
              {room.photos.length > 1 && (
                <div className="photo-dots">
                  {room.photos.map((_, i) => <span key={i} className={i === view.photo ? "on" : ""} />)}
                </div>
              )}
            </div>
            <div className="room-nav">
              {hasPlan ? (
                <button className="minimap" onClick={() => setView({ kind: "plan" })} aria-label="Voltar à planta">
                  <span style={{ position: "relative", display: "block" }}>
                    <img src={p.plan!} alt="" />
                    {room.hotspot && <i style={{ left: `${room.hotspot.x}%`, top: `${room.hotspot.y}%` }} />}
                  </span>
                </button>
              ) : <span />}
              <div className="room-chips">
                {rooms.map((r, i) => (
                  <button key={r.id} className="chip" aria-pressed={i === view.index} onClick={() => openRoom(i)}>
                    {r.name}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
