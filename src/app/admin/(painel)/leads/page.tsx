import { Download, Search } from "lucide-react";

import {
  LeadsManager,
  type LeadRow,
} from "@/components/admin/leads/leads-manager";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { PeriodFilter } from "@/components/admin/period-filter";
import { StatusChips } from "@/components/admin/status-chips";
import { Button } from "@/components/admin/ui/button";
import { Input } from "@/components/admin/ui/input";
import { requireUser } from "@/lib/auth";
import { resolverPeriodo, whereData } from "@/lib/datas";
import { db } from "@/lib/db";
import { statusLabel, todosStatus } from "@/lib/leads";
import { PAGE_SIZE } from "@/lib/pagination";

type SearchParams = {
  periodo?: string;
  de?: string;
  ate?: string;
  estado?: string;
  q?: string;
  page?: string;
};

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await requireUser();
  const sp = await searchParams;

  const periodo = resolverPeriodo(sp);
  const estado = todosStatus.find((s) => s === sp.estado);
  const q = sp.q?.trim() || undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  const base = {
    ...whereData(periodo),
    ...(q && {
      OR: [
        { nome: { contains: q, mode: "insensitive" as const } },
        { telefone: { contains: q } },
        { destino: { contains: q, mode: "insensitive" as const } },
        { mensagem: { contains: q, mode: "insensitive" as const } },
      ],
    }),
  };
  const where = { ...base, ...(estado && { status: estado }) };

  const [total, leads, grouped] = await Promise.all([
    db.contacto.count({ where }),
    db.contacto.findMany({
      where,
      orderBy: { criadoEm: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    db.contacto.groupBy({
      by: ["status"],
      where: base,
      _count: { _all: true },
    }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const counts = new Map<string, number>(
    grouped.map((g) => [g.status, g._count._all]),
  );
  const chips = [
    {
      value: "",
      label: "Todas",
      count: grouped.reduce((s, g) => s + g._count._all, 0),
    },
    ...todosStatus.map((s) => ({
      value: s,
      label: statusLabel[s],
      count: counts.get(s) ?? 0,
    })),
  ];

  const rows: LeadRow[] = leads.map((l) => ({
    id: l.id,
    nome: l.nome,
    telefone: l.telefone,
    destino: l.destino,
    mensagem: l.mensagem,
    status: l.status,
    notas: l.notas,
    clienteId: l.clienteId,
    criadoEm: l.criadoEm.toISOString(),
  }));

  // Filtros a manter ao mudar de página ou de período.
  const filtros: Record<string, string | undefined> = {
    estado,
    q,
    periodo: sp.periodo,
    de: sp.de,
    ate: sp.ate,
  };
  const exportHref = `/api/admin/leads/export?${new URLSearchParams(
    Object.entries(filtros).filter(([, v]) => v) as [string, string][],
  )}`;

  return (
    <div className="space-y-6 p-5 sm:p-6 lg:p-10">
      <PageHeader
        title="Leads"
        description={`${total} ${total === 1 ? "lead" : "leads"} · ${periodo.rotulo}. Altere o estado, guarde notas e converta em cliente.`}
      >
        <Button variant="outline" size="sm" asChild>
          <a href={exportHref}>
            <Download className="h-4 w-4" /> Exportar CSV
          </a>
        </Button>
      </PageHeader>

      <PeriodFilter
        basePath="/admin/leads"
        periodo={periodo}
        extra={{ estado, q }}
      />

      <div>
        <StatusChips
          basePath="/admin/leads"
          chips={chips}
          current={estado ?? ""}
          params={{ q, periodo: sp.periodo, de: sp.de, ate: sp.ate }}
        />

        <form
          method="get"
          action="/admin/leads"
          className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-white p-4 shadow-soft"
        >
          {(["periodo", "de", "ate", "estado"] as const).map(
            (k) =>
              sp[k] && <input key={k} type="hidden" name={k} value={sp[k]} />,
          )}
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Pesquisar nome, telefone, interesse ou mensagem"
              className="pl-10"
            />
          </div>
          <Button type="submit" variant="primary" className="h-11">
            Pesquisar
          </Button>
        </form>

        <LeadsManager
          leads={rows}
          isAdmin={user.role === "ADMIN"}
          canConvert={user.role === "AGENTE"}
        />

        <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-white shadow-soft">
          <Pagination
            basePath="/admin/leads"
            page={page}
            totalPages={totalPages}
            total={total}
            params={filtros}
            className="border-t-0"
          />
        </div>
      </div>
    </div>
  );
}
