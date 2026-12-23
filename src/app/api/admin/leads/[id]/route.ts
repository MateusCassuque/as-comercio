import { NextResponse } from "next/server";
import { LeadStatus } from "@prisma/client";
import { z } from "zod";
import { erro, exigir } from "@/lib/api";
import { db } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  status: z.nativeEnum(LeadStatus),
});

// Qualquer utilizador autenticado pode mudar o estado de uma lead.
export async function PATCH(req: Request, { params }: Ctx) {
  const { user, resposta } = await exigir();
  if (!user) return resposta;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return erro("Estado inválido.");

  const { id } = await params;
  await db.contacto.update({
    where: { id },
    data: { status: parsed.data.status },
  });
  return NextResponse.json({ ok: true });
}

// Só administradores podem apagar.
export async function DELETE(_req: Request, { params }: Ctx) {
  const { user, resposta } = await exigir(true);
  if (!user) return resposta;

  const { id } = await params;
  await db.contacto.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
