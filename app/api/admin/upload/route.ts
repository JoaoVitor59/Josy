import { NextResponse } from "next/server";
import { store } from "@/lib/store";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Arquivo ausente" }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Envie JPG, PNG ou WEBP" }, { status: 400 });
  if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error: "Imagem acima de 8 MB" }, { status: 400 });
  try {
    return NextResponse.json({ url: await store.uploadImage(file) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Falha ao salvar a imagem" }, { status: 500 });
  }
}
