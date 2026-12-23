import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { COOKIE, DURACAO, criarToken, lerToken } from "@/lib/session";

export const hashSenha = (senha: string) => bcrypt.hash(senha, 12);

export const verificarSenha = (senha: string, hash: string) =>
  bcrypt.compare(senha, hash);

type UserSessao = {
  id: string;
  role: "ADMIN" | "AGENTE" | "VIEWER";
  nome: string;
};

export async function abrirSessao(user: UserSessao) {
  const token = await criarToken({
    sub: user.id,
    role: user.role,
    nome: user.nome,
  });

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACAO,
  });
}

export async function fecharSessao() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

// Utilizador atual, revalidado na base de dados (ativo e papel atuais).
export async function getUser() {
  const jar = await cookies();
  const sessao = await lerToken(jar.get(COOKIE)?.value);
  if (!sessao) return null;

  const user = await db.user.findUnique({ where: { id: sessao.sub } });
  if (!user || !user.ativo) return null;
  return user;
}

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/admin/login");
  return user;
}

// Administrador ou agente: quem pode registar e tratar clientes e processos.
export async function requireEscrita() {
  const user = await requireUser();
  if (user.role === "VIEWER") redirect("/admin");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/admin");
  return user;
}
