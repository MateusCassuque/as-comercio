import { NextResponse } from "next/server";
import { z } from "zod";
import { erro, exigir } from "@/lib/api";
import { hashSenha, verificarSenha } from "@/lib/auth";
import { db } from "@/lib/db";

const schema = z.object({
  atual: z.string().min(1, "Indique a palavra-passe atual."),
  nova: z
    .string()
    .min(8, "A nova palavra-passe deve ter pelo menos 8 caracteres."),
});

// Altera a palavra-passe do utilizador autenticado (exige a atual).
export async function POST(req: Request) {
  const { user, resposta } = await exigir();
  if (!user) return resposta;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return erro(parsed.error.issues[0]?.message ?? "Dados inválidos.");
  }

  const { atual, nova } = parsed.data;

  if (!(await verificarSenha(atual, user.senhaHash))) {
    return erro("A palavra-passe atual está incorreta.", 403);
  }
  if (atual === nova) {
    return erro("A nova palavra-passe deve ser diferente da atual.");
  }

  await db.user.update({
    where: { id: user.id },
    data: { senhaHash: await hashSenha(nova) },
  });

  return NextResponse.json({ ok: true });
}
