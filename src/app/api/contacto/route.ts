import { NextResponse } from "next/server";
import { schema } from "@/lib/schema";
import { db } from "@/lib/db";
export async function POST(req: Request) {
  const p = schema.safeParse(await req.json());
  if (!p.success)
    return NextResponse.json({ erro: p.error.flatten() }, { status: 400 });
  await db.contacto.create({
    data: {
      nome: p.data.nome,
      telefone: p.data.telefone,
      destino: p.data.destino || null,
      mensagem: p.data.mensagem ?? "",
    },
  });
  return NextResponse.json({ ok: true });
}
