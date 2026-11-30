"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Photo = { src: string; label: string };

export default function Gallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const thumbs = useRef<HTMLDivElement>(null);
  const n = photos.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, go]);

  // mantém a miniatura escolhida visível
  useEffect(() => {
    thumbs.current?.querySelector<HTMLElement>(`[data-i="${i}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [i]);

  // arrastar com o dedo na foto principal
  const startX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => (startX.current = e.touches[0].clientX);
  const onTouchEnd = (e: React.TouchEvent) => {
    if (startX.current === null) return;
    const dx = e.changedTouches[0].clientX - startX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    startX.current = null;
  };

  if (n === 0) return <div className="gal-main gal-empty">Sem fotos</div>;
  const cur = photos[i];

  return (
    <div className="gal">
      <div className="gal-thumbs" ref={thumbs}>
        {photos.map((p, k) => (
          <button key={p.src} data-i={k} className={k === i ? "on" : ""} onMouseEnter={() => setI(k)} onClick={() => setI(k)} aria-label={`Foto ${k + 1}${p.label ? `: ${p.label}` : ""}`}>
            <img src={p.src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <div className="gal-main" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <button className="gal-open" onClick={() => setOpen(true)} aria-label="Ver foto em tela cheia">
          <img src={cur.src} alt={cur.label ? `${title}: ${cur.label}` : title} />
        </button>
        <span className="gal-counter">{i + 1} / {n}{cur.label ? ` · ${cur.label}` : ""}</span>
        {n > 1 && (
          <>
            <button className="gal-arrow prev" onClick={() => go(-1)} aria-label="Foto anterior">‹</button>
            <button className="gal-arrow next" onClick={() => go(1)} aria-label="Próxima foto">›</button>
          </>
        )}
      </div>

      {open && (
        <div className="lb" role="dialog" aria-modal="true" aria-label="Fotos em tela cheia" onClick={(e) => e.target === e.currentTarget && setOpen(false)} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <button className="lb-close" onClick={() => setOpen(false)} aria-label="Fechar">✕</button>
          <img src={cur.src} alt={cur.label ? `${title}: ${cur.label}` : title} />
          <span className="lb-caption">{i + 1} / {n}{cur.label ? ` · ${cur.label}` : ""}</span>
          {n > 1 && (
            <>
              <button className="gal-arrow prev" onClick={() => go(-1)} aria-label="Foto anterior">‹</button>
              <button className="gal-arrow next" onClick={() => go(1)} aria-label="Próxima foto">›</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
