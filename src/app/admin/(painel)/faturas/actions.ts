"use server";

import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";

import { db as prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { recomputeProcessoInvoices } from "@/lib/invoice-balance-server";
import { parseDateOrNull } from "@/lib/serialize";
import { invoiceSchema, type InvoiceValues } from "@/lib/validations/invoice";

type Tx = Prisma.TransactionClient;

/**
 * Próximo número de fatura (FAT-0001, FAT-0002, …).
 *
 * Usa um contador que só avança: eliminar uma fatura nunca "devolve" o número,
 * por isso não há colisões nem números repetidos. O incremento é atómico (uma
 * única instrução na base de dados), logo dois processos em simultâneo recebem
 * números diferentes. Se, por qualquer razão, o número já existir (p. ex. uma
 * fatura criada à mão), salta para o seguinte livre.
 */
async function nextInvoiceNumber(tx: Tx): Promise<string> {
  for (let attempt = 0; attempt < 50; attempt++) {
    const counter = await tx.invoiceCounter.upsert({
      where: { id: 1 },
      update: { lastNumber: { increment: 1 } },
      create: { id: 1, lastNumber: 1 },
    });

    const number = `FAT-${String(counter.lastNumber).padStart(4, "0")}`;
    const taken = await tx.invoice.findUnique({
      where: { number },
      select: { id: true },
    });
    if (!taken) return number;
  }

  throw new Error("Não foi possível gerar um número de fatura livre.");
}

export async function createInvoice(values: InvoiceValues) {
  await requireAdmin();
  const parsed = invoiceSchema.parse(values);

  await prisma.$transaction(async (tx) => {
    const number = await nextInvoiceNumber(tx);

    await tx.invoice.create({
      data: {
        number,
        processoId: parsed.processoId,
        amount: parsed.amount,
        status: parsed.status,
        issueDate: parseDateOrNull(parsed.issueDate) ?? new Date(),
        dueDate: parseDateOrNull(parsed.dueDate) ?? new Date(),
        paymentMethod: parsed.paymentMethod || null,
        notes: parsed.notes || null,
        paidAt: parsed.status === "PAGA" ? new Date() : null,
        fechaProcesso: parsed.fechaProcesso,
      },
    });

    // Calcula a parcela e o valor em falta (e ajusta as restantes faturas do processo).
    await recomputeProcessoInvoices(tx, parsed.processoId);
  });

  revalidatePath("/admin/faturas");
  revalidatePath("/admin/financeiro");
  revalidatePath("/admin");
  revalidatePath("/admin/clientes/[id]", "page");
  revalidatePath("/admin/processos/[id]", "page");
}

export async function updateInvoice(id: string, values: InvoiceValues) {
  await requireAdmin();
  const parsed = invoiceSchema.parse(values);

  const existing = await prisma.invoice.findUnique({
    where: { id },
    select: { status: true, processoId: true },
  });
  const justPaid = parsed.status === "PAGA" && existing?.status !== "PAGA";
  const unpaid = parsed.status !== "PAGA" && existing?.status === "PAGA";

  await prisma.$transaction(async (tx) => {
    await tx.invoice.update({
      where: { id },
      data: {
        processoId: parsed.processoId,
        amount: parsed.amount,
        status: parsed.status,
        issueDate: parseDateOrNull(parsed.issueDate) ?? new Date(),
        dueDate: parseDateOrNull(parsed.dueDate) ?? new Date(),
        paymentMethod: parsed.paymentMethod || null,
        notes: parsed.notes || null,
        fechaProcesso: parsed.fechaProcesso,
        ...(justPaid ? { paidAt: new Date() } : {}),
        ...(unpaid ? { paidAt: null } : {}),
      },
    });

    await recomputeProcessoInvoices(tx, parsed.processoId);
    // Se a fatura mudou de processo, o processo antigo também precisa de ser recalculado.
    if (existing && existing.processoId !== parsed.processoId) {
      await recomputeProcessoInvoices(tx, existing.processoId);
    }
  });

  revalidatePath("/admin/faturas");
  revalidatePath("/admin/financeiro");
  revalidatePath("/admin");
  revalidatePath("/admin/clientes/[id]", "page");
  revalidatePath("/admin/processos/[id]", "page");
}

export async function deleteInvoice(id: string) {
  await requireAdmin();
  await prisma.$transaction(async (tx) => {
    const invoice = await tx.invoice.delete({
      where: { id },
      select: { processoId: true },
    });
    await recomputeProcessoInvoices(tx, invoice.processoId);
  });
  revalidatePath("/admin/faturas");
  revalidatePath("/admin/financeiro");
  revalidatePath("/admin");
  revalidatePath("/admin/clientes/[id]", "page");
  revalidatePath("/admin/processos/[id]", "page");
}
