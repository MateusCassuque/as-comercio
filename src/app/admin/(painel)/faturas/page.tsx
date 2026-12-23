import type { Metadata } from "next";

import type { Prisma } from "@prisma/client";

import { db as prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { toInvoiceRow } from "@/lib/invoice-rows";
import { firstParam, hasKey, paginate, parsePage } from "@/lib/pagination";
import { PageHeader } from "@/components/admin/page-header";
import { StatusChips } from "@/components/admin/status-chips";
import {
  InvoicesTable,
  type InvoiceRow,
} from "@/components/admin/faturas/invoices-table";
import type { ProcessoOption } from "@/components/admin/faturas/invoice-form-dialog";

export const metadata: Metadata = {
  title: "Faturas | Painel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function FaturasPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const q = firstParam(params.q).trim();

  // Filtros por estado. "Vencidas" inclui as pendentes cuja data de vencimento já passou,
  // e "Pendentes" só as que ainda estão dentro do prazo — assim os números não se sobrepõem.
  const now = new Date();
  const ESTADOS: Record<
    string,
    { label: string; where: Prisma.InvoiceWhereInput }
  > = {
    pendente: {
      label: "Pendentes",
      where: { status: "PENDENTE", dueDate: { gte: now } },
    },
    vencida: {
      label: "Vencidas",
      where: {
        OR: [
          { status: "VENCIDA" },
          { status: "PENDENTE", dueDate: { lt: now } },
        ],
      },
    },
    paga: { label: "Pagas", where: { status: "PAGA" } },
    cancelada: { label: "Canceladas", where: { status: "CANCELADA" } },
  };
  const rawEstado = firstParam(params.estado);
  const estado = hasKey(ESTADOS, rawEstado) ? rawEstado : "";

  const searchWhere: Prisma.InvoiceWhereInput = q
    ? {
        OR: [
          { number: { contains: q, mode: "insensitive" } },
          { processo: { title: { contains: q, mode: "insensitive" } } },
          {
            processo: {
              client: { name: { contains: q, mode: "insensitive" } },
            },
          },
        ],
      }
    : {};

  const where: Prisma.InvoiceWhereInput = {
    AND: [searchWhere, estado ? ESTADOS[estado].where : {}],
  };

  const [totalAll, ...stateCounts] = await Promise.all([
    prisma.invoice.count(),
    ...Object.values(ESTADOS).map((e) =>
      prisma.invoice.count({ where: e.where }),
    ),
  ]);
  const chips = [
    { value: "", label: "Todas", count: totalAll },
    ...Object.entries(ESTADOS).map(([value, e], i) => ({
      value,
      label: e.label,
      count: stateCounts[i],
    })),
  ];

  const total = await prisma.invoice.count({ where });
  const { page, totalPages, skip, take } = paginate(
    total,
    parsePage(params.page),
  );

  const [invoices, processos] = await Promise.all([
    prisma.invoice.findMany({
      where,
      include: {
        processo: {
          select: {
            title: true,
            client: {
              select: {
                name: true,
                phone: true,
                email: true,
                taxId: true,
              },
            },
          },
        },
      },
      orderBy: { issueDate: "desc" },
      skip,
      take,
    }),
    prisma.processo.findMany({
      include: {
        client: { select: { name: true } },
        invoices: {
          where: { status: { not: "CANCELADA" } },
          select: { id: true, amount: true, createdAt: true },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { title: "asc" },
    }),
  ]);

  const invoiceRows: InvoiceRow[] = invoices.map(toInvoiceRow);

  const processoOptions: ProcessoOption[] = processos.map((processo) => ({
    id: processo.id,
    title: processo.title,
    value: Number(processo.value),
    client: { name: processo.client.name },
    invoices: processo.invoices.map((inv) => ({
      id: inv.id,
      amount: Number(inv.amount),
      createdAt: inv.createdAt.toISOString(),
    })),
  }));

  return (
    <div className="p-5 sm:p-6 lg:p-10">
      <PageHeader
        title="Faturas"
        description="Emita e acompanhe as faturas de cada processo."
      />
      <StatusChips
        basePath="/admin/faturas"
        chips={chips}
        current={estado}
        params={{ q }}
      />
      <InvoicesTable
        invoices={invoiceRows}
        processos={processoOptions}
        q={q}
        estado={estado}
        page={page}
        totalPages={totalPages}
        total={total}
      />
    </div>
  );
}
