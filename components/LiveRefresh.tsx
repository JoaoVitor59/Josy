"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Atualização em tempo real: confere a versão do conteúdo a cada poucos segundos
 * e recarrega os dados da página quando algo muda no painel.
 */
export default function LiveRefresh({ initial, interval = 8000 }: { initial: string; interval?: number }) {
  const router = useRouter();
  const current = useRef(initial);
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/version", { cache: "no-store" });
        const { v } = await r.json();
        if (alive && v && v !== current.current) {
          current.current = v;
          router.refresh();
        }
      } catch {}
    };
    const id = setInterval(tick, interval);
    document.addEventListener("visibilitychange", tick);
    return () => {
      alive = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router, interval]);
  return null;
}
