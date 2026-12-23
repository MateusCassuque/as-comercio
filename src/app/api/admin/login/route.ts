import { NextResponse } from "next/server";
import { z } from "zod";
import { abrirSessao, verificarSenha } from "@/lib/auth";
import { erro } from "@/lib/api";
import { db } from "@/lib/db";

const schema = z.object({
  email: z.string().email(),
  senha: z.string().min(1),
});

// Limite simples de tentativas por e-mail (em memória, por instância).
const MAX = 5;
const JANELA = 15 * 60 * 1000;
const tentativas = new Map<string, { n: number; ate: number }>();

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return erro("Indique o e-mail e a senha.");

  const email = parsed.data.email.toLowerCase();
  const agora = Date.now();
  const registo = tentativas.get(email);

  if (registo && registo.ate > agora && registo.n >= MAX) {
    return erro("Demasiadas tentativas. Tente novamente em 15 minutos.", 429);
  }

  const user = await db.user.findUnique({ where: { email } });
  const ok =
    user?.ativo && (await verificarSenha(parsed.data.senha, user.senhaHash));

  if (!user || !ok) {
    tentativas.set(email, {
      n: (registo && registo.ate > agora ? registo.n : 0) + 1,
      ate: agora + JANELA,
    });
    return erro("E-mail ou senha incorretos.", 401);
  }

  tentativas.delete(email);
  await abrirSessao({ id: user.id, role: user.role, nome: user.nome });
  return NextResponse.json({ ok: true });
}
