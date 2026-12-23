import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { escopoProcessos } from "@/lib/permissoes";

// Server Actions podem ser chamadas diretamente, por isso cada mutação confere
// a sessão aqui (o layout e o middleware só protegem a navegação).
export async function requireAdmin() {
  const user = await getUser();
  if (!user || user.role !== "ADMIN") {
    throw new Error("Não autorizado.");
  }
  return user;
}

// Para ações que também o perfil "Consulta" pode fazer (ex.: tratar leads).
export async function requireStaff() {
  const user = await getUser();
  if (!user) throw new Error("Não autorizado.");
  return user;
}

// Registar/alterar clientes e processos: administrador ou agente.
export async function requireEscrita() {
  const user = await getUser();
  if (!user || user.role === "VIEWER") throw new Error("Não autorizado.");
  return user;
}

// Garante que o processo está no âmbito do utilizador (agente só mexe nos seus).
export async function requireAcessoProcesso(
  user: { id: string; role: "ADMIN" | "AGENTE" | "VIEWER" },
  processoId: string,
) {
  const ok = await db.processo.findFirst({
    where: { id: processoId, ...escopoProcessos(user) },
    select: { id: true },
  });
  if (!ok) throw new Error("Não autorizado.");
}
