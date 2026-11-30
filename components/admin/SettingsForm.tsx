"use client";

import { useState } from "react";
import type { Settings } from "@/lib/types";

const FIELDS: { k: keyof Settings; label: string; hint?: string; long?: boolean; span?: number }[] = [
  { k: "brokerName", label: "Nome no site", span: 3 },
  { k: "creci", label: "CRECI", span: 3 },
  { k: "whatsapp", label: "WhatsApp", hint: "Com DDI e DDD, só números. Ex.: 5511999999999", span: 2 },
  { k: "email", label: "E-mail", span: 2 },
  { k: "instagram", label: "Instagram", hint: "Ex.: @seuperfil", span: 2 },
  { k: "city", label: "Frase pequena acima do título", hint: "Ex.: Diadema, São Bernardo e região", span: 6 },
  { k: "heroTitle", label: "Título da página inicial", span: 6 },
  { k: "heroSubtitle", label: "Texto abaixo do título", long: true, span: 6 },
  { k: "about", label: "Sobre você", long: true, span: 6 },
];

export default function SettingsForm({ initial }: { initial: Settings }) {
  const [s, setS] = useState(initial);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <>
      <div className="a-head"><h1>Dados do site</h1></div>
      <div className="a-card">
        <div className="form-grid">
          {FIELDS.map((f) => (
            <label key={f.k} className="field" style={{ gridColumn: `span ${f.span ?? 3}` }}>
              {f.label} {f.hint && <small>{f.hint}</small>}
              {f.long ? (
                <textarea value={s[f.k]} onChange={(e) => setS({ ...s, [f.k]: e.target.value })} />
              ) : (
                <input value={s[f.k]} onChange={(e) => setS({ ...s, [f.k]: e.target.value })} />
              )}
            </label>
          ))}
        </div>
      </div>
      <div className="save-bar">
        <span className={`msg ${msg.startsWith("Salvo") ? "ok" : msg ? "err" : ""}`} role="status">{msg}</span>
        <button
          className="btn btn-gold"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const r = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
            setBusy(false);
            setMsg(r.ok ? "Salvo! O site já foi atualizado." : "Não foi possível salvar.");
          }}
        >
          {busy ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </>
  );
}
