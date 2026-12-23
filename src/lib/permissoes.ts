import type { Prisma } from "@prisma/client";

export type Perfil = "ADMIN" | "AGENTE" | "VIEWER";

export const PERFIL_LABEL: Record<Perfil, string> = {
  ADMIN: "Administrador",
  AGENTE: "Agente",
  VIEWER: "Consulta",
};

export const PERFIL_DESCRICAO: Record<Perfil, string> = {
  ADMIN: "Administrador (acesso total e atribui processos)",
  AGENTE: "Agente (regista clientes e processos, trata os seus processos)",
  VIEWER: "Consulta (vê leads e os processos que lhe forem atribuídos)",
};

type Utilizador = { id: string; role: Perfil };

/** Pode registar e alterar clientes e processos. */
export const podeEscrever = (role: Perfil) =>
  role === "ADMIN" || role === "AGENTE";

/**
 * Processos que o utilizador pode ver:
 * - administrador: todos;
 * - agente: os atribuídos a ele e os que ele registou;
 * - consulta: só os atribuídos a ele.
 */
export function escopoProcessos(user: Utilizador): Prisma.ProcessoWhereInput {
  if (user.role === "ADMIN") return {};
  if (user.role === "AGENTE") {
    return { OR: [{ assigneeId: user.id }, { createdById: user.id }] };
  }
  return { assigneeId: user.id };
}

/** Clientes visíveis: o agente vê todos (para não duplicar registos); consulta só os dos seus processos. */
export function escopoClientes(user: Utilizador): Prisma.ClientWhereInput {
  if (user.role === "VIEWER")
    return { processos: { some: { assigneeId: user.id } } };
  return {};
}
