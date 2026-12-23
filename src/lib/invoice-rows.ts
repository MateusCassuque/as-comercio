import type { Client, Invoice, Processo } from "@prisma/client";

import type { InvoiceRow } from "@/components/admin/faturas/invoices-table";

type InvoiceWithRelations = Invoice & {
  processo: Pick<Processo, "title"> & {
    client: Pick<Client, "name" | "phone" | "email" | "taxId">;
  };
};

/** Converte uma fatura do Prisma no formato usado pelas tabelas e pelo PDF. */
export function toInvoiceRow(invoice: InvoiceWithRelations): InvoiceRow {
  return {
    id: invoice.id,
    number: invoice.number,
    processoId: invoice.processoId,
    amount: Number(invoice.amount),
    status: invoice.status,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    paymentMethod: invoice.paymentMethod,
    notes: invoice.notes,
    fechaProcesso: invoice.fechaProcesso,
    createdAt: invoice.createdAt,
    installment: invoice.installment,
    totalProcesso:
      invoice.totalProcesso === null ? null : Number(invoice.totalProcesso),
    previouslyInvoiced:
      invoice.previouslyInvoiced === null
        ? null
        : Number(invoice.previouslyInvoiced),
    remaining: invoice.remaining === null ? null : Number(invoice.remaining),
    processo: {
      title: invoice.processo.title,
      client: {
        name: invoice.processo.client.name,
        telefone: invoice.processo.client.phone || "",
        email: invoice.processo.client.email || "",
        nif: invoice.processo.client.taxId || "",
      },
    },
  };
}

export function isInvoiceOverdue(invoice: {
  status: string;
  dueDate: Date | string;
}) {
  return (
    invoice.status === "VENCIDA" ||
    (invoice.status === "PENDENTE" && new Date(invoice.dueDate) < new Date())
  );
}

/** Totais (em Kz) de um conjunto de faturas. Canceladas não contam. */
export function summarizeInvoices(
  invoices: { amount: number; status: string }[],
) {
  let invoiced = 0;
  let received = 0;
  let outstanding = 0;

  invoices.forEach((inv) => {
    if (inv.status === "CANCELADA") return;
    invoiced += inv.amount;
    if (inv.status === "PAGA") received += inv.amount;
    else outstanding += inv.amount;
  });

  return { invoiced, received, outstanding };
}
