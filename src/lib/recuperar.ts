import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { site } from "@/lib/site";

const VALIDADE = 60 * 60 * 1000; // 1 hora

export const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

// Cria um token de uso único e invalida os pedidos anteriores ainda pendentes.
export async function criarPedido(userId: string) {
  const token = randomBytes(32).toString("hex");

  await db.passwordReset.deleteMany({ where: { userId, usadoEm: null } });
  await db.passwordReset.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      expiraEm: new Date(Date.now() + VALIDADE),
    },
  });

  return token;
}

// Devolve o pedido válido (não usado e não expirado) para o token indicado.
export async function pedidoValido(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;

  const pedido = await db.passwordReset.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });

  if (!pedido || pedido.usadoEm || pedido.expiraEm < new Date()) return null;
  if (!pedido.user.ativo) return null;
  return pedido;
}

// Envia o e-mail com o link. Usa a API do Resend se RESEND_API_KEY estiver definida;
// caso contrário escreve o link nos logs do servidor (útil em desenvolvimento).
export async function enviarLinkRecuperacao(
  para: { nome: string; email: string },
  token: string,
) {
  const link = `${site.url}/admin/redefinir?token=${token}`;
  const chave = process.env.RESEND_API_KEY;

  if (!chave) {
    console.log(`[recuperação de senha] ${para.email}: ${link}`);
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${chave}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from:
        process.env.MAIL_FROM ?? `AS Comércio Geral <onboarding@resend.dev>`,
      to: [para.email],
      subject: "Recuperar palavra-passe — AS Comércio Geral",
      html: `<p>Olá ${para.nome},</p>
<p>Recebemos um pedido para redefinir a palavra-passe do painel.</p>
<p><a href="${link}">Definir nova palavra-passe</a></p>
<p>O link é válido durante 1 hora. Se não foi você, ignore este e-mail.</p>`,
    }),
  });

  if (!res.ok) {
    console.error("[recuperação de senha] falha no envio:", res.status);
  }
}
