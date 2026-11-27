import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { normalizeSettings } from "@/lib/normalize";
import { refreshSite } from "@/lib/revalidate";

export async function GET() {
  return NextResponse.json(await store.getSettings());
}

export async function PUT(req: Request) {
  const s = normalizeSettings(await req.json().catch(() => ({})));
  await store.saveSettings(s);
  refreshSite();
  return NextResponse.json(s);
}
