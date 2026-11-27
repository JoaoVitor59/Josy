"use client";

import { useRef, useState } from "react";
import { uploadImage } from "./upload";

function useDrop(onFiles: (files: File[]) => void) {
  const [drag, setDrag] = useState(false);
  return {
    drag,
    props: {
      onDragOver: (e: React.DragEvent) => {
        e.preventDefault();
        setDrag(true);
      },
      onDragLeave: () => setDrag(false),
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        setDrag(false);
        const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
        if (files.length) onFiles(files);
      },
    },
  };
}

/** Uma imagem só (fachada, panorâmica). */
export function SingleImage({ value, onChange, hint }: { value: string | null; onChange: (url: string | null) => void; hint: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const send = async (files: File[]) => {
    setBusy(true);
    setErr("");
    try {
      onChange(await uploadImage(files[0]));
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  };
  const { drag, props } = useDrop(send);
  return (
    <div className={`uploader${drag ? " drag" : ""}`} {...props}>
      {value ? <img className="preview" src={value} alt="" /> : <div className="preview" style={{ display: "grid", placeItems: "center", color: "#8a8e96", fontSize: 14 }}>{hint}</div>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="btn btn-sm" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? "Enviando…" : value ? "Trocar imagem" : "Escolher imagem"}
        </button>
        {value && <button type="button" className="btn btn-sm btn-danger" onClick={() => onChange(null)}>Remover</button>}
        <span style={{ fontSize: 12, color: "#8a8e96", alignSelf: "center" }}>ou arraste a foto aqui</span>
      </div>
      {err && <div className="err">{err}</div>}
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.length && send(Array.from(e.target.files))} />
    </div>
  );
}

/** Várias fotos com reordenação (a primeira é a capa do cômodo). */
export function PhotoList({ value, onChange }: { value: string[]; onChange: (urls: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [err, setErr] = useState("");
  const latest = useRef(value);
  latest.current = value;

  const send = async (files: File[]) => {
    setErr("");
    setBusy((n) => n + files.length);
    for (const f of files) {
      try {
        const url = await uploadImage(f);
        latest.current = [...latest.current, url];
        onChange(latest.current);
      } catch (e) {
        setErr((e as Error).message);
      }
      setBusy((n) => n - 1);
    }
  };
  const move = (i: number, d: number) => {
    const next = [...value];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const { drag, props } = useDrop(send);
  return (
    <div className={`uploader${drag ? " drag" : ""}`} {...props}>
      {value.length > 0 && (
        <div className="thumbs">
          {value.map((src, i) => (
            <div className="thumb" key={src + i}>
              <img src={src} alt="" />
              {i === 0 && <span className="first">CAPA</span>}
              <div className="tools">
                <button type="button" title="Mover para a esquerda" onClick={() => move(i, -1)}>←</button>
                <button type="button" title="Mover para a direita" onClick={() => move(i, 1)}>→</button>
                <button type="button" title="Remover" onClick={() => onChange(value.filter((_, k) => k !== i))}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <button type="button" className="btn btn-sm" onClick={() => input.current?.click()}>+ Adicionar fotos</button>
        <span style={{ fontSize: 12, color: "#8a8e96" }}>
          {busy > 0 ? `Enviando ${busy} foto(s)…` : "Pode selecionar várias de uma vez ou arrastar aqui"}
        </span>
      </div>
      {err && <div className="err">{err}</div>}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files?.length) send(Array.from(e.target.files));
          e.target.value = "";
        }}
      />
    </div>
  );
}
