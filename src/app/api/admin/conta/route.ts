import { NextResponse } from "next/server";
import { z } from "zod";
import { erro, exigir } from "@/lib/api";
import { abrirSessao } from "@/lib/auth";
import { db } from "@/lib/db";

const schema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, "Indique o nome.")
    .max(80, "Nome demasiado longo."),
});

// Atualiza o nome do utilizador autenticado.
export async function PATCH(req: Request) {
  const { user, resposta } = await exigir();
  if (!user) return resposta;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return erro(parsed.error.issues[0]?.message ?? "Dados inválidos.");
  }

  const atualizado = await db.user.update({
    where: { id: user.id },
    data: { nome: parsed.data.nome },
  });

  // O nome também vive no cookie de sessão; renova-o.
  await abrirSessao({
    id: atualizado.id,
    role: atualizado.role,
    nome: atualizado.nome,
  });

  return NextResponse.json({ ok: true, nome: atualizado.nome });
}
