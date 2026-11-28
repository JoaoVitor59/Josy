/**
 * Movimentos de câmera (Web Animations API). Cada animação termina exatamente
 * no estado que o CSS já define, então ao final ela é removida sem "pulo".
 */

export const EASE = "cubic-bezier(.65,0,.35,1)";
export const EASE_OUT = "cubic-bezier(.16,1,.3,1)";

export function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function run(
  el: Element | null | undefined,
  frames: Keyframe[],
  { duration, delay = 0, easing = EASE }: { duration: number; delay?: number; easing?: string },
): Promise<void> {
  if (!el) return Promise.resolve();
  const reduced = reducedMotion();
  // com "reduzir movimento" ativo, vira só um esmaecimento curto
  const kf = reduced ? frames.map((f) => ({ opacity: f.opacity ?? 1 })) : frames;
  const a = el.animate(kf, { duration: reduced ? 220 : duration, delay: reduced ? 0 : delay, easing, fill: "both" });
  return a.finished.then(
    () => a.cancel(),
    () => {},
  );
}

/**
 * Troca de foto com a câmera avançando: a foto atual cresce e desfoca
 * enquanto a próxima chega de um pouco mais perto e se assenta.
 */
export function pushPhoto(container: HTMLElement | null, src: string, alt: string, opts: { delay?: number; first?: boolean } = {}) {
  if (!container) return;
  const layer = document.createElement("div");
  layer.className = "photo-layer";
  const img = new Image();
  img.alt = alt;
  img.src = src;
  layer.appendChild(img);
  const old = Array.from(container.children) as HTMLElement[];
  container.appendChild(layer);

  const go = () => {
    // foto vertical (celular): mostra inteira, com a própria foto desfocada preenchendo as laterais
    if (img.naturalWidth && img.naturalWidth / img.naturalHeight < 1.15) {
      layer.classList.add("portrait");
      const bg = new Image();
      bg.src = src;
      bg.alt = "";
      bg.className = "bg";
      layer.insertBefore(bg, img);
    }
    run(
      layer,
      [
        { opacity: 0, transform: "scale(1.22)", filter: "blur(6px)" },
        { opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
      ],
      { duration: opts.first ? 1300 : 1100, delay: opts.delay ?? 0, easing: EASE_OUT },
    );
    old.forEach((o) => {
      const a = o.animate(
        [
          { opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
          { opacity: 0, transform: "scale(1.35)", filter: "blur(8px)" },
        ],
        { duration: reducedMotion() ? 220 : 900, easing: EASE, fill: "forwards" },
      );
      a.finished.then(() => o.remove(), () => o.remove());
    });
  };
  // espera a imagem decodificar para a animação não engasgar
  img.decode().then(go, go);
}
