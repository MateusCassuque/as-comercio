import { NextResponse } from "next/server";
import type { User } from "@prisma/client";
import { getUser } from "@/lib/auth";

export const erro = (mensagem: string, status = 400) =>
  NextResponse.json({ erro: mensagem }, { status });

type Acesso =
  | { user: User; resposta?: undefined }
  | { user?: undefined; resposta: NextResponse };

// Devolve o utilizador autenticado ou uma resposta de erro pronta a enviar.
// Uso: const { user, resposta } = await exigir(); if (!user) return resposta;
export async function exigir(admin = false): Promise<Acesso> {
  const user = await getUser();
  if (!user) return { resposta: erro("Sessão expirada.", 401) };
  if (admin && user.role !== "ADMIN") {
    return { resposta: erro("Sem permissão.", 403) };
  }
  return { user };
}
