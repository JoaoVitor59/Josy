import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { normalizeProperty } from "@/lib/normalize";
import { refreshSite } from "@/lib/revalidate";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Ctx) {
  const p = await store.getProperty((await params).id);
  return p ? NextResponse.json(p) : NextResponse.json({ error: "Não encontrado" }, { status: 404 });
}

export async function PUT(req: Request, { params }: Ctx) {
  const existing = await store.getProperty((await params).id);
  if (!existing) return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const p = normalizeProperty(body, existing, await store.listProperties());
  await store.saveProperty(p);
  refreshSite();
  return NextResponse.json(p);
}

export async function DELETE(_: Request, { params }: Ctx) {
  await store.deleteProperty((await params).id);
  refreshSite();
  return NextResponse.json({ ok: true });
}
