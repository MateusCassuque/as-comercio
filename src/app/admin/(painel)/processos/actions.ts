"use server";

import { revalidatePath } from "next/cache";
import type { ProcessoStatus } from "@prisma/client";

import { db as prisma } from "@/lib/db";
import {
  requireAcessoProcesso,
  requireAdmin,
  requireEscrita,
} from "@/lib/require-admin";
import { recomputeProcessoInvoices } from "@/lib/invoice-balance-server";
import { parseDateOrNull } from "@/lib/serialize";
import { tituloAutomatico } from "@/lib/processo-labels";
import {
  PROCESSO_STATUS_VALUES,
  processoSchema,
  type ProcessoValues,
} from "@/lib/validations/processo";

function atualizarVistas() {
  revalidatePath("/admin");
  revalidatePath("/admin/processos");
  revalidatePath("/admin/clientes/[id]", "page");
  revalidatePath("/admin/processos/[id]", "page");
  revalidatePath("/admin/financeiro");
}

/** Só aceita atribuir a utilizadores ativos. */
async function responsavelValido(id?: string | null) {
  if (!id) return null;
  const alvo = await prisma.user.findFirst({
    where: { id, ativo: true },
    select: { id: true },
  });
  if (!alvo) throw new Error("Utilizador inválido ou desativado.");
  return alvo.id;
}

export async function createProcesso(values: ProcessoValues) {
  const user = await requireEscrita();
  const parsed = processoSchema.parse(values);

  // Agente: o processo fica logo atribuído a ele. Administrador: escolhe (ou deixa sem responsável).
  const assigneeId =
    user.role === "AGENTE"
      ? user.id
      : await responsavelValido(parsed.assigneeId);

  await prisma.processo.create({
    data: {
      title: parsed.title || tituloAutomatico(parsed.service, parsed.location),
      description: parsed.description || null,
      clientId: parsed.clientId,
      service: parsed.service,
      status: parsed.status,
      priority: parsed.priority,
      value: parsed.value,
      startDate: parseDateOrNull(parsed.startDate),
      dueDate: parseDateOrNull(parsed.dueDate),
      location: parsed.location || null,
      assigneeId,
      assignedAt: assigneeId ? new Date() : null,
      createdById: user.id,
      completedAt: parsed.status === "CONCLUIDO" ? new Date() : null,
    },
  });

  atualizarVistas();
}

export async function updateProcesso(id: string, values: ProcessoValues) {
  const user = await requireEscrita();
  await requireAcessoProcesso(user, id);
  const parsed = processoSchema.parse(values);

  const existing = await prisma.processo.findUnique({
    where: { id },
    select: { status: true, assigneeId: true },
  });
  const justCompleted =
    parsed.status === "CONCLUIDO" && existing?.status !== "CONCLUIDO";

  // Só o administrador muda o responsável; o agente mantém o que já existe.
  const novoResponsavel =
    user.role === "ADMIN"
      ? await responsavelValido(parsed.assigneeId)
      : (existing?.assigneeId ?? null);
  const mudouResponsavel = novoResponsavel !== (existing?.assigneeId ?? null);

  // O valor do processo pode ter mudado: recalcula o "em falta" das faturas dele.
  await prisma.$transaction(async (tx) => {
    await tx.processo.update({
      where: { id },
      data: {
        title:
          parsed.title || tituloAutomatico(parsed.service, parsed.location),
        description: parsed.description || null,
        clientId: parsed.clientId,
        service: parsed.service,
        status: parsed.status,
        priority: parsed.priority,
        value: parsed.value,
        startDate: parseDateOrNull(parsed.startDate),
        dueDate: parseDateOrNull(parsed.dueDate),
        location: parsed.location || null,
        ...(mudouResponsavel
          ? {
              assigneeId: novoResponsavel,
              assignedAt: novoResponsavel ? new Date() : null,
            }
          : {}),
        ...(justCompleted ? { completedAt: new Date() } : {}),
      },
    });

    await recomputeProcessoInvoices(tx, id);
  });

  atualizarVistas();
}

/** Atribui (ou retira) o responsável de um processo. Só administradores. */
export async function assignProcesso(id: string, userId: string | null) {
  await requireAdmin();
  const assigneeId = await responsavelValido(userId);
  await prisma.processo.update({
    where: { id },
    data: { assigneeId, assignedAt: assigneeId ? new Date() : null },
  });
  atualizarVistas();
}

/** Atribui vários processos de uma vez ao mesmo utilizador. Só administradores. */
export async function assignProcessos(ids: string[], userId: string | null) {
  await requireAdmin();
  if (ids.length === 0) return;
  const assigneeId = await responsavelValido(userId);
  await prisma.processo.updateMany({
    where: { id: { in: ids } },
    data: { assigneeId, assignedAt: assigneeId ? new Date() : null },
  });
  atualizarVistas();
}

/** Muda só o estado (administrador, ou agente nos seus processos). */
export async function updateProcessoStatus(id: string, status: ProcessoStatus) {
  const user = await requireEscrita();
  await requireAcessoProcesso(user, id);
  if (!PROCESSO_STATUS_VALUES.includes(status))
    throw new Error("Estado inválido.");

  await prisma.processo.update({
    where: { id },
    data: { status, completedAt: status === "CONCLUIDO" ? new Date() : null },
  });
  atualizarVistas();
}

export async function deleteProcesso(id: string) {
  await requireAdmin();
  // onDelete: Cascade no schema remove também as faturas desse processo.
  await prisma.processo.delete({ where: { id } });
  atualizarVistas();
}
