import type { Metadata } from "next";
import type { Prisma, ProcessoStatus } from "@prisma/client";

import { db as prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import {
  escopoClientes,
  escopoProcessos,
  podeEscrever,
} from "@/lib/permissoes";
import { firstParam, hasKey, paginate, parsePage } from "@/lib/pagination";
import { PageHeader } from "@/components/admin/page-header";
import { StatusChips } from "@/components/admin/status-chips";
import { PROCESSO_STATUS_LABELS } from "@/lib/processo-labels";
import {
  ProcessosTable,
  type ProcessoRow,
} from "@/components/admin/processos/processos-table";

export const metadata: Metadata = {
  title: "Processos | Painel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ProcessosPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const user = await requireUser();
  const isAdmin = user.role === "ADMIN";
  const canEdit = podeEscrever(user.role);
  const params = await searchParams;
  const q = firstParam(params.q).trim();

  const rawEstado = firstParam(params.estado);
  const estado = hasKey(PROCESSO_STATUS_LABELS, rawEstado)
    ? (rawEstado as ProcessoStatus)
    : "";

  // Filtro por responsável (só administradores): "sem" ou o id de um utilizador.
  const resp = isAdmin ? firstParam(params.resp) : "";

  // O âmbito do utilizador (OR) e a pesquisa (OR) juntam-se com AND para não se anularem.
  const escopo = escopoProcessos(user);
  const where: Prisma.ProcessoWhereInput = {
    AND: [
      escopo,
      resp === "sem" ? { assigneeId: null } : resp ? { assigneeId: resp } : {},
      estado ? { status: estado } : {},
      q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { client: { name: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {},
    ],
  };

  const total = await prisma.processo.count({ where });
  const { page, totalPages, skip, take } = paginate(
    total,
    parsePage(params.page),
  );

  const [processos, clients, grouped, utilizadores] = await Promise.all([
    prisma.processo.findMany({
      where,
      include: {
        client: { select: { name: true } },
        assignee: { select: { nome: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take,
    }),
    prisma.client.findMany({
      where: escopoClientes(user),
      orderBy: { name: "asc" },
    }),
    prisma.processo.groupBy({
      by: ["status"],
      where: escopo,
      _count: { _all: true },
    }),
    isAdmin
      ? prisma.user.findMany({
          where: { ativo: true },
          orderBy: { nome: "asc" },
          select: { id: true, nome: true, role: true },
        })
      : Promise.resolve(null),
  ]);

  const counts = new Map<string, number>(
    grouped.map((g) => [g.status, g._count._all]),
  );
  const chips = [
    {
      value: "",
      label: "Todos",
      count: grouped.reduce((sum, g) => sum + g._count._all, 0),
    },
    ...(Object.keys(PROCESSO_STATUS_LABELS) as ProcessoStatus[]).map(
      (status) => ({
        value: status,
        label: PROCESSO_STATUS_LABELS[status],
        count: counts.get(status) ?? 0,
      }),
    ),
  ];

  const rows: ProcessoRow[] = processos.map((processo) => ({
    id: processo.id,
    title: processo.title,
    description: processo.description,
    clientId: processo.clientId,
    service: processo.service,
    status: processo.status,
    priority: processo.priority,
    value: Number(processo.value),
    startDate: processo.startDate,
    dueDate: processo.dueDate,
    assigneeId: processo.assigneeId,
    assignee: processo.assignee,
    location: processo.location,
    client: { name: processo.client.name },
  }));

  return (
    <div className="p-5 sm:p-6 lg:p-10">
      <PageHeader
        title={user.role === "AGENTE" ? "Os meus processos" : "Processos"}
        description={
          isAdmin
            ? "Acompanhe os processos e atribua-os aos agentes."
            : user.role === "AGENTE"
              ? "Os processos que lhe foram atribuídos e os que registou."
              : "Os processos que lhe foram atribuídos (só consulta)."
        }
      />
      <StatusChips
        basePath="/admin/processos"
        chips={chips}
        current={estado}
        params={{ q }}
      />
      <ProcessosTable
        processos={rows}
        clients={clients}
        q={q}
        estado={estado}
        resp={resp}
        users={utilizadores ?? undefined}
        canDelete={isAdmin}
        page={page}
        totalPages={totalPages}
        total={total}
        canEdit={canEdit}
      />
    </div>
  );
}
