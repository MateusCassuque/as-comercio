import { NextResponse } from "next/server";
import { z } from "zod";
import { erro, exigir } from "@/lib/api";
import { hashSenha } from "@/lib/auth";
import { db } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  ativo: z.boolean().optional(),
  role: z.enum(["ADMIN", "AGENTE", "VIEWER"]).optional(),
  senha: z
    .string()
    .min(8, "A senha deve ter pelo menos 8 caracteres.")
    .optional(),
});

export async function PATCH(req: Request, { params }: Ctx) {
  const { user, resposta } = await exigir(true);
  if (!user) return resposta;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return erro(parsed.error.issues[0]?.message ?? "Dados inválidos.");
  }

  const { id } = await params;
  const { ativo, role, senha } = parsed.data;

  // Evita que o admin se bloqueie a si próprio.
  if (id === user.id && (ativo === false || (role && role !== "ADMIN"))) {
    return erro("Não pode desativar nem despromover a sua própria conta.");
  }

  await db.user.update({
    where: { id },
    data: {
      ...(ativo !== undefined && { ativo }),
      ...(role && { role }),
      ...(senha && { senhaHash: await hashSenha(senha) }),
    },
  });
  return NextResponse.json({ ok: true });
}
