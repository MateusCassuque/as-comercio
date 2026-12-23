import { NextResponse } from "next/server";
import { fecharSessao } from "@/lib/auth";

export async function POST() {
  await fecharSessao();
  return NextResponse.json({ ok: true });
}
