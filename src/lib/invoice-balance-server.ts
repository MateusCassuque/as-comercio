import type { Prisma } from "@prisma/client";

import { computeBalance, round2 } from "@/lib/invoice-balance";

/**
 * Recalcula, por ordem de criação, o número da parcela e o valor em falta de TODAS as
 * faturas de um processo. Chama-se dentro da mesma transacção sempre que uma fatura é
 * criada, editada (valor, estado, processo), cancelada ou eliminada, e quando o valor do
 * processo muda — assim as faturas seguintes nunca ficam com números desactualizados
 * (p. ex. ao eliminar a 1.ª parcela, a 2.ª passa a mostrar o que realmente falta).
 *
 * Faturas CANCELADAS não contam como faturado.
 */
export async function recomputeProcessoInvoices(
  tx: Prisma.TransactionClient,
  processoId: string,
) {
  const processo = await tx.processo.findUnique({
    where: { id: processoId },
    select: { value: true },
  });
  if (!processo) return;

  const invoices = await tx.invoice.findMany({
    where: { processoId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: {
      id: true,
      amount: true,
      status: true,
      fechaProcesso: true,
      installment: true,
      totalProcesso: true,
      previouslyInvoiced: true,
      remaining: true,
    },
  });

  const total = Number(processo.value);
  let running = 0;
  let count = 0;

  for (const invoice of invoices) {
    const amount = Number(invoice.amount);
    const balance = computeBalance({
      total,
      previouslyInvoiced: running,
      amount,
      settles: invoice.fechaProcesso,
    });
    const installment = count + 1;

    const unchanged =
      invoice.installment === installment &&
      Number(invoice.totalProcesso) === balance.total &&
      Number(invoice.previouslyInvoiced) === balance.previouslyInvoiced &&
      Number(invoice.remaining) === balance.remaining &&
      invoice.totalProcesso !== null &&
      invoice.previouslyInvoiced !== null &&
      invoice.remaining !== null;

    if (!unchanged) {
      await tx.invoice.update({
        where: { id: invoice.id },
        data: {
          installment,
          totalProcesso: balance.total,
          previouslyInvoiced: balance.previouslyInvoiced,
          remaining: balance.remaining,
        },
      });
    }

    if (invoice.status !== "CANCELADA") {
      running = round2(running + amount);
      count += 1;
    }
  }
}
