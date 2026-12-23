import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";

import { db as prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { escopoClientes, podeEscrever } from "@/lib/permissoes";
import { firstParam, paginate, parsePage } from "@/lib/pagination";
import { PageHeader } from "@/components/admin/page-header";
import { ClientsTable } from "@/components/admin/clientes/clients-table";

export const metadata: Metadata = {
  title: "Clientes | Painel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const user = await requireUser();
  const canEdit = podeEscrever(user.role);
  const params = await searchParams;
  const q = firstParam(params.q).trim();

  const pesquisa: Prisma.ClientWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { phone: { contains: q } },
          { company: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};
  const where: Prisma.ClientWhereInput = {
    AND: [escopoClientes(user), pesquisa],
  };

  const total = await prisma.client.count({ where });
  const { page, totalPages, skip, take } = paginate(
    total,
    parsePage(params.page),
  );

  const clients = await prisma.client.findMany({
    where,
    include: { _count: { select: { processos: true } } },
    orderBy: { createdAt: "desc" },
    skip,
    take,
  });

  return (
    <div className="p-5 sm:p-6 lg:p-10">
      <PageHeader
        title="Clientes"
        description="Registe e gira os clientes associados a processos e faturas."
      />
      <ClientsTable
        clients={clients}
        q={q}
        page={page}
        totalPages={totalPages}
        total={total}
        canEdit={canEdit}
        canDelete={user.role === "ADMIN"}
      />
    </div>
  );
}
