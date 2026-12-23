import { NextResponse } from "next/server";
import { z } from "zod";
import { erro } from "@/lib/api";
import { db } from "@/lib/db";
import { criarPedido, enviarLinkRecuperacao } from "@/lib/recuperar";

const schema = z.object({
  email: z.string().email("Indique um e-mail válido."),
});

// Limite simples de pedidos por e-mail (em memória, por instância).
const MAX = 3;
const JANELA = 15 * 60 * 1000;
const pedidos = new Map<string, { n: number; ate: number }>();

// Pede o link de recuperação. A resposta é sempre a mesma, exista ou não a conta.
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return erro(parsed.error.issues[0]?.message ?? "Dados inválidos.");
  }

  const email = parsed.data.email.toLowerCase();
  const agora = Date.now();
  const registo = pedidos.get(email);
  const n = registo && registo.ate > agora ? registo.n : 0;

  if (n >= MAX) {
    return erro("Demasiados pedidos. Tente novamente em 15 minutos.", 429);
  }
  pedidos.set(email, {
    n: n + 1,
    ate: registo && registo.ate > agora ? registo.ate : agora + JANELA,
  });

  const user = await db.user.findUnique({ where: { email } });
  if (user?.ativo) {
    const token = await criarPedido(user.id);
    await enviarLinkRecuperacao({ nome: user.nome, email: user.email }, token);
  }

  return NextResponse.json({ ok: true });
}
