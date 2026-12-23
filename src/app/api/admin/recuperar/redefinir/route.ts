import { NextResponse } from "next/server";
import { z } from "zod";
import { erro } from "@/lib/api";
import { hashSenha } from "@/lib/auth";
import { db } from "@/lib/db";
import { pedidoValido } from "@/lib/recuperar";

const schema = z.object({
  token: z.string().min(1),
  senha: z.string().min(8, "A palavra-passe deve ter pelo menos 8 caracteres."),
});

// Define a nova palavra-passe a partir do link recebido por e-mail.
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return erro(parsed.error.issues[0]?.message ?? "Dados inválidos.");
  }

  const pedido = await pedidoValido(parsed.data.token);
  if (!pedido) return erro("Link inválido ou expirado. Peça um novo.", 410);

  await db.$transaction([
    db.user.update({
      where: { id: pedido.userId },
      data: { senhaHash: await hashSenha(parsed.data.senha) },
    }),
    db.passwordReset.update({
      where: { id: pedido.id },
      data: { usadoEm: new Date() },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
