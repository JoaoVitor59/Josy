import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { normalizeProperty } from "@/lib/normalize";
import { refreshSite } from "@/lib/revalidate";

export async function GET() {
  return NextResponse.json(await store.listProperties());
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const all = await store.listProperties();
  const p = normalizeProperty(body, null, all);
  await store.saveProperty(p);
  refreshSite();
  return NextResponse.json(p);
}
