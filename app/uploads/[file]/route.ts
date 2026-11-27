import { promises as fs } from "fs";
import path from "path";
import { UPLOAD_DIR } from "@/lib/store/local";

/** Serve as fotos enviadas no modo local (no Supabase elas vêm direto do Storage). */
const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const name = path.basename((await params).file);
  const ext = name.split(".").pop() ?? "";
  if (!TYPES[ext]) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(new Uint8Array(data), { headers: { "Content-Type": TYPES[ext], "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
