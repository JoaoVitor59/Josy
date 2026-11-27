import { NextResponse } from "next/server";
import { contentVersion } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ v: await contentVersion() }, { headers: { "Cache-Control": "no-store" } });
}
