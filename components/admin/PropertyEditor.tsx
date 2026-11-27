"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Property, Room } from "@/lib/types";
import { newId, formatPrice } from "@/lib/format";
import { lotById, lotFitsType } from "@/lib/map";
import { PhotoList, SingleImage } from "./Uploaders";
import LotPicker from "./LotPicker";

type Msg = { kind: "ok" | "err" | ""; text: string };

export default function PropertyEditor({
  initial,
  takenLots,
  isNew = false,
}: {
  initial: Property;
  takenLots: Record<string, string>;
  isNew?: boolean;
}) {
  const router = useRouter();
  const [p, setP] = useState<Property>(initial);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<Msg>({ kind: "", text: "" });
  const [activeRoom, setActiveRoom] = useState<string | null>(initial.rooms[0]?.id ?? null);
  const [highlightsText, setHighlightsText] = useState(initial.highlights.join("\n"));

  const set = <K extends keyof Property>(k: K, v: Property[K]) => {
    setP((prev) => ({ ...prev, [k]: v }));
    setDirty(true);
  };
  const setRoom = (id: string, patch: Partial<Room>) => {
    setP((prev) => ({ ...prev, rooms: prev.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
    setDirty(true);
  };

  // mensagem depois de criar um imóvel novo (a página muda de endereço)
  useEffect(() => {
    try {
      if (sessionStorage.getItem("josy_saved")) {
        sessionStorage.removeItem("josy_saved");
        setMsg({ kind: "ok", text: initial.published ? "Imóvel criado! O site já foi atualizado." : "Imóvel criado como rascunho." });
      }
    } catch {}
  }, [initial.published]);

  // aviso ao sair com alterações não salvas
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  // se mudar casa <-> apartamento e o lote não servir mais, tira do mapa
  useEffect(() => {
    const lot = lotById(p.lotId);
    if (lot && !lotFitsType(lot, p.type)) set("lotId", null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.type]);

  const save = async () => {
    setSaving(true);
    setMsg({ kind: "", text: "" });
    const body = { ...p, highlights: highlightsText.split("\n").map((s) => s.trim()).filter(Boolean) };
    const r = await fetch(isNew ? "/api/admin/properties" : `/api/admin/properties/${p.id}`, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);
    if (!r.ok) {
      setMsg({ kind: "err", text: "Não foi possível salvar. Verifique a conexão e tente de novo." });
      return;
    }
    const saved: Property = await r.json();
    setP(saved);
    setDirty(false);
    if (p.lotId && !saved.lotId) setMsg({ kind: "err", text: "Salvo, mas o lote escolhido já estava ocupado. Escolha outro." });
    else setMsg({ kind: "ok", text: saved.published ? "Salvo! O site já foi atualizado." : "Salvo como rascunho (não aparece no site)." });
    if (isNew) {
      try {
        sessionStorage.setItem("josy_saved", "1");
      } catch {}
      router.replace(`/admin/imoveis/${saved.id}`);
    }
    else router.refresh();
  };

  const remove = async () => {
    if (!confirm(`Excluir "${p.title}" definitivamente? Esta ação não pode ser desfeita.`)) return;
    await fetch(`/api/admin/properties/${p.id}`, { method: "DELETE" });
    setDirty(false);
    router.push("/admin");
    router.refresh();
  };

  const addRoom = () => {
    const r: Room = { id: newId(), name: "", description: "", photos: [], hotspot: null };
    setP((prev) => ({ ...prev, rooms: [...prev.rooms, r] }));
    setActiveRoom(r.id);
    setDirty(true);
  };
  const moveRoom = (i: number, d: number) => {
    const rooms = [...p.rooms];
    const j = i + d;
    if (j < 0 || j >= rooms.length) return;
    [rooms[i], rooms[j]] = [rooms[j], rooms[i]];
    set("rooms", rooms);
  };

  const planRef = useRef<HTMLDivElement>(null);
  const placeHotspot = (e: React.MouseEvent) => {
    if (!activeRoom || !planRef.current) return;
    const b = planRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - b.left) / b.width) * 1000) / 10;
    const y = Math.round(((e.clientY - b.top) / b.height) * 1000) / 10;
    setRoom(activeRoom, { hotspot: { x, y } });
  };
  const active = p.rooms.find((r) => r.id === activeRoom);

  return (
    <>
      <div className="a-head">
        <div>
          <Link href="/admin" style={{ fontSize: 14, color: "#6b6f78" }}>← Todos os imóveis</Link>
          <h1 style={{ marginTop: 4 }}>{isNew ? "Novo imóvel" : p.title || "Sem título"}</h1>
        </div>
        {!isNew && p.published && (
          <a className="btn" href={`/imovel/${p.slug}`} target="_blank" rel="noopener">Ver no site ↗</a>
        )}
      </div>

      {/* 1. Informações */}
      <div className="a-card">
        <div className="a-section" style={{ marginTop: 0 }}>
          <h2>1. Informações</h2>
          <p>O básico que aparece no site.</p>
          <div className="form-grid">
            <label className="field c3">
              Título
              <input value={p.title} placeholder="Ex.: Casa com piscina no Jardim Europa" onChange={(e) => set("title", e.target.value)} />
            </label>
            <label className="field c1">
              Tipo
              <select value={p.type} onChange={(e) => set("type", e.target.value as Property["type"])}>
                <option value="casa">Casa</option>
                <option value="apartamento">Apartamento</option>
              </select>
            </label>
            <label className="field c2">
              Preço (R$)
              <input inputMode="numeric" value={p.price || ""} placeholder="Ex.: 850000" onChange={(e) => set("price", Number(e.target.value.replace(/\D/g, "")) || 0)} />
              <small>{p.price ? formatPrice(p.price) : "Deixe vazio para \"Sob consulta\""}</small>
            </label>
            <label className="field c2">
              Bairro
              <input value={p.neighborhood} onChange={(e) => set("neighborhood", e.target.value)} />
            </label>
            <label className="field c4" style={{ gridColumn: "span 4" }}>
              Endereço <small>(aparece na página do imóvel; pode ser só a rua)</small>
              <input value={p.address} onChange={(e) => set("address", e.target.value)} />
            </label>
            {(
              [
                ["area", "Área (m²)"],
                ["bedrooms", "Quartos"],
                ["bathrooms", "Banheiros"],
                ["parking", "Vagas"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="field c1" style={{ gridColumn: "span 1" }}>
                {label}
                <input inputMode="numeric" value={p[k] || ""} onChange={(e) => set(k, Number(e.target.value.replace(/[^\d.]/g, "")) || 0)} />
              </label>
            ))}
            <label className="field c2">
              Situação
              <select value={p.status} onChange={(e) => set("status", e.target.value as Property["status"])}>
                <option value="disponivel">Disponível</option>
                <option value="reservado">Reservado</option>
                <option value="vendido">Vendido (sai do mapa)</option>
              </select>
            </label>
            <label className="field c6">
              Descrição
              <textarea value={p.description} onChange={(e) => set("description", e.target.value)} placeholder="Conte o que o imóvel tem de especial." />
            </label>
            <label className="field c6">
              Destaques <small>(um por linha. Ex.: Piscina, Aceita financiamento)</small>
              <textarea style={{ minHeight: 80 }} value={highlightsText} onChange={(e) => { setHighlightsText(e.target.value); setDirty(true); }} />
            </label>
          </div>
        </div>
      </div>

      {/* 2. Imagens principais */}
      <div className="a-card" style={{ marginTop: 16 }}>
        <div className="a-section" style={{ marginTop: 0 }}>
          <h2>2. Imagens principais</h2>
          <p>A foto de capa abre a página. A visão panorâmica é a imagem do imóvel inteiro (planta 3D, maquete ou foto de cima), onde ficam os pontos clicáveis de cada cômodo.</p>
          <div className="form-grid">
            <div className="field c3">
              Foto de capa (fachada)
              <SingleImage value={p.cover} onChange={(u) => set("cover", u)} hint="Fachada ou vista aérea" />
            </div>
            <div className="field c3">
              Visão panorâmica do imóvel
              <SingleImage value={p.plan} onChange={(u) => set("plan", u)} hint="Planta 3D / vista de cima" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Cômodos */}
      <div className="a-card" style={{ marginTop: 16 }}>
        <div className="a-section" style={{ marginTop: 0 }}>
          <h2>3. Cômodos</h2>
          <p>Cada cômodo vira um ponto clicável na visão panorâmica. Selecione o cômodo e clique na imagem abaixo para marcar onde ele fica.</p>

          {p.plan && p.rooms.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 14, marginBottom: 8 }}>
                {active ? (
                  <>Clique na imagem para posicionar: <b>{active.name || "cômodo sem nome"}</b></>
                ) : (
                  "Selecione um cômodo abaixo"
                )}
              </div>
              <div className="place-box" ref={planRef} onClick={placeHotspot}>
                <img src={p.plan} alt="Visão panorâmica" />
                {p.rooms.map((r) =>
                  r.hotspot ? (
                    <div key={r.id} className={`pin${r.id === activeRoom ? " active" : ""}`} style={{ left: `${r.hotspot.x}%`, top: `${r.hotspot.y}%` }}>
                      <i />
                      <b>{r.name || "?"}</b>
                    </div>
                  ) : null,
                )}
              </div>
            </div>
          )}
          {!p.plan && p.rooms.length > 0 && (
            <p style={{ background: "#fbf0d5", color: "#8a6510", padding: 10, borderRadius: 8, fontSize: 14 }}>
              Envie a visão panorâmica (passo 2) para marcar os cômodos nela. Sem ela, o visitante navega pelos cômodos em sequência.
            </p>
          )}

          {p.rooms.map((r, i) => (
            <div key={r.id} className="room-edit" style={r.id === activeRoom ? { borderColor: "#e8b65a", boxShadow: "0 0 0 2px #f7e3b8" } : undefined} onFocusCapture={() => setActiveRoom(r.id)}>
              <div className="room-edit-head">
                <label className="field" style={{ flex: 1 }}>
                  <span className="sr-only">Nome do cômodo</span>
                  <input value={r.name} placeholder="Nome do cômodo (ex.: Sala de estar)" onChange={(e) => setRoom(r.id, { name: e.target.value })} />
                </label>
                <button type="button" className={`btn btn-sm${r.id === activeRoom ? " btn-gold" : ""}`} onClick={() => setActiveRoom(r.id)} disabled={!p.plan}>
                  {r.hotspot ? "📍 Reposicionar" : "📍 Marcar na planta"}
                </button>
                <button type="button" className="btn btn-sm" onClick={() => moveRoom(i, -1)} title="Subir">↑</button>
                <button type="button" className="btn btn-sm" onClick={() => moveRoom(i, 1)} title="Descer">↓</button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => {
                    if (r.photos.length && !confirm(`Remover o cômodo "${r.name}"?`)) return;
                    set("rooms", p.rooms.filter((x) => x.id !== r.id));
                  }}
                >
                  Remover
                </button>
              </div>
              <label className="field">
                <span>Descrição curta <small>(opcional)</small></span>
                <input value={r.description} onChange={(e) => setRoom(r.id, { description: e.target.value })} />
              </label>
              <PhotoList value={r.photos} onChange={(photos) => setRoom(r.id, { photos })} />
            </div>
          ))}
          <button type="button" className="btn" style={{ marginTop: 12 }} onClick={addRoom}>+ Adicionar cômodo</button>
        </div>
      </div>

      {/* 4. Mapa */}
      <div className="a-card" style={{ marginTop: 16 }}>
        <div className="a-section" style={{ marginTop: 0 }}>
          <h2>4. Lugar no mapa do bairro</h2>
          <p>Escolha qual casa ou prédio do mapa vai ficar colorido para este imóvel. {p.lotId ? <b>Lote escolhido: {p.lotId}</b> : "Sem lote, o imóvel aparece só na lista."}</p>
          <LotPicker value={p.lotId} type={p.type} taken={takenLots} onChange={(id) => set("lotId", id)} />
        </div>
      </div>

      <div className="save-bar">
        <label className="toggle">
          <input type="checkbox" checked={p.published} onChange={(e) => set("published", e.target.checked)} />
          Mostrar no site
        </label>
        <span className={`msg ${msg.kind}`} role="status">
          {msg.text || (dirty ? "Alterações não salvas" : "")}
        </span>
        <div style={{ display: "flex", gap: 8 }}>
          {!isNew && <button type="button" className="btn btn-danger" onClick={remove}>Excluir</button>}
          <button type="button" className="btn btn-gold" onClick={save} disabled={saving || !p.title.trim()}>
            {saving ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </div>
    </>
  );
}
