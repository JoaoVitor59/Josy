/**
 * Reduz a foto no navegador antes de enviar (máx. 2400px, JPEG ~85%).
 * Fotos de celular têm 5–15 MB; depois disso ficam com ~400 KB, carregam rápido no site
 * e cabem no limite de envio da hospedagem.
 */
async function compress(file: File, maxSide = 2400, quality = 0.85): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("Arquivo não é imagem");
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 1.5 * 1024 * 1024 && file.type !== "image/png") return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Falha ao processar"))), "image/jpeg", quality));
}

export async function uploadImage(file: File): Promise<string> {
  const blob = await compress(file);
  const form = new FormData();
  form.append("file", new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: blob.type || "image/jpeg" }));
  const r = await fetch("/api/admin/upload", { method: "POST", body: form });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Falha no envio");
  return data.url as string;
}
