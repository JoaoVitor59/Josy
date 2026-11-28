"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Property, Settings } from "@/lib/types";
import { STATUS_LABEL, TYPE_LABEL } from "@/lib/types";
import { formatPrice, whatsappLink } from "@/lib/format";
import { EASE_OUT, pushPhoto, run } from "@/lib/camera";

type View = { kind: "cover" } | { kind: "plan" } | { kind: "room"; index: number; photo: number };

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function PropertyViewer({ p, settings }: { p: Property; settings: Settings }) {
  const rooms = p.rooms.filter((r) => r.photos.length > 0);
  const hasPlan = !!p.plan;
  const [view, setView] = useState<View>({ kind: "cover" });
  const prev = useRef<View | null>(null);
  const busy = useRef(false);

  const coverRef = useRef<HTMLElement>(null);
  const coverImgRef = useRef<HTMLImageElement>(null);
  const planRef = useRef<HTMLElement>(null);
  const planBoxRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);

  const go = useCallback((v: View) => {
    if (busy.current) return;
    setView(v);
  }, []);
  const openRoom = useCallback((index: number) => go({ kind: "room", index, photo: 0 }), [go]);
  const room = view.kind === "room" ? rooms[view.index] : null;

  // ---- movimentos de câmera a cada troca de tela ----
  useIsoLayoutEffect(() => {
    const from = prev.current;
    prev.current = view;
    const hot = (v: View | null) => (v?.kind === "room" ? rooms[v.index]?.hotspot : null);
    const lock = (ms: number) => {
      busy.current = true;
      setTimeout(() => (busy.current = false), ms);
    };

    // chegada na página: a câmera "pousa" na fachada vinda do mapa
    if (!from) {
      document.querySelectorAll<HTMLElement>(".map-dive").forEach((v) =>
        v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease-out", fill: "forwards" }).finished.then(() => v.remove()),
      );
      run(coverImgRef.current, [{ opacity: 0, transform: "scale(1.35)" }, { opacity: 1, transform: "scale(1)" }], { duration: 1400, easing: EASE_OUT });
      run(coverRef.current?.querySelector(".cover-info"), [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 900, delay: 500, easing: EASE_OUT });
      return;
    }

    // fachada -> planta: avança pela foto e a planta entra se aproximando
    if (from.kind === "cover" && view.kind === "plan") {
      lock(1000);
      run(coverRef.current, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.6)" }], { duration: 950 });
      run(planRef.current, [{ opacity: 0, transform: "scale(1.25)" }, { opacity: 1, transform: "scale(1)" }], { duration: 1000, delay: 200, easing: EASE_OUT });
    }

    // planta -> fachada: recua
    if (from.kind === "plan" && view.kind === "cover") {
      lock(900);
      run(planRef.current, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.2)" }], { duration: 800 });
      run(coverRef.current, [{ opacity: 0, transform: "scale(1.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 1000, delay: 100, easing: EASE_OUT });
    }

    // planta -> cômodo: zoom exatamente no ponto do cômodo e entra na foto
    if (from.kind === "plan" && view.kind === "room") {
      lock(1300);
      const h = hot(view);
      if (planBoxRef.current) planBoxRef.current.style.transformOrigin = h ? `${h.x}% ${h.y}%` : "50% 50%";
      run(planBoxRef.current, [{ transform: "scale(1)" }, { transform: "scale(3.4)" }], { duration: 1150 });
      run(planRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: 550, delay: 600 });
      run(roomRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 550 });
      pushPhoto(photoRef.current, rooms[view.index].photos[view.photo], rooms[view.index].name, { delay: 500, first: true });
      return;
    }

    // cômodo -> planta: a câmera recua até a planta, saindo pelo ponto do cômodo
    if (from.kind === "room" && view.kind === "plan") {
      lock(1200);
      const h = hot(from);
      if (planBoxRef.current) planBoxRef.current.style.transformOrigin = h ? `${h.x}% ${h.y}%` : "50% 50%";
      run(roomRef.current, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.7)" }], { duration: 700 });
      run(planRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 150 });
      run(planBoxRef.current, [{ transform: "scale(3.4)" }, { transform: "scale(1)" }], { duration: 1200, delay: 100, easing: EASE_OUT });
      return;
    }

    // fachada -> cômodo (imóvel sem planta)
    if (from.kind === "cover" && view.kind === "room") {
      lock(1100);
      run(coverRef.current, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.6)" }], { duration: 950 });
      run(roomRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 400 });
      pushPhoto(photoRef.current, rooms[view.index].photos[view.photo], rooms[view.index].name, { delay: 350, first: true });
      return;
    }

    // cômodo -> fachada (imóvel sem planta)
    if (from.kind === "room" && view.kind === "cover") {
      lock(900);
      run(roomRef.current, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.7)" }], { duration: 700 });
      run(coverRef.current, [{ opacity: 0, transform: "scale(1.4)" }, { opacity: 1, transform: "scale(1)" }], { duration: 1000, delay: 100, easing: EASE_OUT });
      return;
    }

    // cômodo -> outro cômodo / outra foto: a câmera avança para a próxima imagem
    if (from.kind === "room" && view.kind === "room" && (from.index !== view.index || from.photo !== view.photo)) {
      pushPhoto(photoRef.current, rooms[view.index].photos[view.photo], rooms[view.index].name);
    }
  }, [view]);

  const step = useCallback(
    (d: number) => {
      if (view.kind !== "room" || !room) return;
      const next = view.photo + d;
      if (next >= 0 && next < room.photos.length) return go({ ...view, photo: next });
      const ri = (view.index + d + rooms.length) % rooms.length;
      go({ kind: "room", index: ri, photo: d > 0 ? 0 : rooms[ri].photos.length - 1 });
    },
    [view, room, rooms, go],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") go(view.kind === "room" ? (hasPlan ? { kind: "plan" } : { kind: "cover" }) : { kind: "cover" });
      if (view.kind === "room" && e.key === "ArrowRight") step(1);
      if (view.kind === "room" && e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, step, hasPlan, go]);

  // pré-carrega as fotos para as transições ficarem fluidas
  useEffect(() => {
    const t = setTimeout(() => rooms.forEach((r) => r.photos.forEach((src) => ((new Image()).src = src))), 1200);
    return () => clearTimeout(t);
  }, [rooms]);

  const wa = settings.whatsapp ? whatsappLink(settings.whatsapp, `Olá! Tenho interesse no imóvel "${p.title}" que vi no site.`) : null;

  return (
    <main className="viewer">
      <div className="viewer-top">
        {view.kind === "cover" ? (
          <Link href="/" className="btn btn-sm" style={{ background: "rgba(0,0,0,.45)" }}>← Voltar ao bairro</Link>
        ) : view.kind === "plan" ? (
          <button className="btn btn-sm" onClick={() => go({ kind: "cover" })}>← Fachada</button>
        ) : (
          <button className="btn btn-sm" style={{ background: "rgba(0,0,0,.45)" }} onClick={() => go(hasPlan ? { kind: "plan" } : { kind: "cover" })}>
            ← {hasPlan ? "Voltar à planta" : "Voltar"}
          </button>
        )}
        <span style={{ fontFamily: "var(--serif)", fontSize: 18, color: view.kind === "plan" ? "#1d1f24" : "#fff", transition: "color .6s" }}>
          {settings.brokerName}
        </span>
      </div>

      {/* 1. Fachada / vista aérea */}
      <section ref={coverRef} className="stage stage-cover" data-on={view.kind === "cover"} aria-hidden={view.kind !== "cover"}>
        {p.cover && <img ref={coverImgRef} src={p.cover} alt={`Fachada de ${p.title}`} />}
        <div className="cover-info">
          <div className="eyebrow">
            {TYPE_LABEL[p.type]}
            {p.neighborhood && ` · ${p.neighborhood}`}
            {p.status !== "disponivel" && ` · ${STATUS_LABEL[p.status]}`}
          </div>
          <h1>{p.title}</h1>
          <div className="price">{formatPrice(p.price)}</div>
          <div className="facts">
            {p.area > 0 && <span><b>{p.area}</b> m²</span>}
            {p.bedrooms > 0 && <span><b>{p.bedrooms}</b> quartos</span>}
            {p.bathrooms > 0 && <span><b>{p.bathrooms}</b> banheiros</span>}
            {p.parking > 0 && <span><b>{p.parking}</b> vagas</span>}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {(hasPlan || rooms.length > 0) && (
              <button className="btn btn-gold" onClick={() => (hasPlan ? go({ kind: "plan" }) : openRoom(0))}>
                Explorar o imóvel por dentro →
              </button>
            )}
            {wa && <a className="btn" href={wa} target="_blank" rel="noopener">Agendar visita</a>}
          </div>
        </div>
      </section>

      {/* 2. Visão panorâmica com pontos clicáveis */}
      {hasPlan && (
        <section ref={planRef} className="stage stage-plan" data-on={view.kind === "plan"} aria-hidden={view.kind !== "plan"}>
          <div className="plan-area">
            <div className="plan-box labels" ref={planBoxRef}>
              <img src={p.plan!} alt={`Visão panorâmica de ${p.title}`} />
              {rooms.map((r, i) =>
                r.hotspot ? (
                  <button key={r.id} className="hotspot" style={{ left: `${r.hotspot.x}%`, top: `${r.hotspot.y}%` }} onClick={() => openRoom(i)} aria-label={`Ver ${r.name}`}>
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
              {p.area > 0 && <span><b>{p.area} m²</b>Área</span>}
              {p.bedrooms > 0 && <span><b>{p.bedrooms}</b>Quartos</span>}
              {p.bathrooms > 0 && <span><b>{p.bathrooms}</b>Banheiros</span>}
              {p.parking > 0 && <span><b>{p.parking}</b>Vagas</span>}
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
            {p.highlights.length > 0 && <ul className="highlights">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
            {wa && (
              <a className="btn btn-gold" style={{ width: "100%", marginTop: 12 }} href={wa} target="_blank" rel="noopener">
                Tenho interesse
              </a>
            )}
          </aside>
        </section>
      )}

      {/* 3. Cômodo em tela cheia (as fotos entram por pushPhoto, em camadas) */}
      <section ref={roomRef} className="stage stage-room" data-on={view.kind === "room"} aria-hidden={view.kind !== "room"}>
        <div className="room-photo" ref={photoRef} />
        {room && view.kind === "room" && (
          <>
            <div className="photo-arrows">
              <button onClick={() => step(-1)} aria-label="Anterior">‹</button>
              <button onClick={() => step(1)} aria-label="Próxima">›</button>
            </div>
            <div className="room-caption" key={room.id}>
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
                <button className="minimap" onClick={() => go({ kind: "plan" })} aria-label="Voltar à planta">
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
