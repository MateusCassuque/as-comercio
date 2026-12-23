import { NextResponse } from "next/server";
import { z } from "zod";
import { erro, exigir } from "@/lib/api";
import { hashSenha } from "@/lib/auth";
import { db } from "@/lib/db";

const schema = z.object({
  nome: z.string().min(2, "Indique o nome."),
  email: z.string().email("E-mail inválido."),
  senha: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
  role: z.enum(["ADMIN", "AGENTE", "VIEWER"]),
});

export async function POST(req: Request) {
  const { user, resposta } = await exigir(true);
  if (!user) return resposta;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return erro(parsed.error.issues[0]?.message ?? "Dados inválidos.");
  }

  const { nome, senha, role } = parsed.data;
  const email = parsed.data.email.toLowerCase();

  if (await db.user.findUnique({ where: { email } })) {
    return erro("Já existe um utilizador com este e-mail.", 409);
  }

  await db.user.create({
    data: { nome, email, role, senhaHash: await hashSenha(senha) },
  });
  return NextResponse.json({ ok: true });
}
