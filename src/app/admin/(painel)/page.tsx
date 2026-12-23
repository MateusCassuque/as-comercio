import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CalendarClock,
  FileText,
  Inbox,
  Hourglass,
  Target,
  UserX,
  Users,
  Wallet,
} from "lucide-react";

import { KpiCard } from "@/components/admin/dashboard/kpi-card";
import {
  LeadsTrendChart,
  RevenueChart,
  ServiceDonut,
} from "@/components/admin/dashboard/overview-charts";
import { PageHeader } from "@/components/admin/page-header";
import { PeriodFilter } from "@/components/admin/period-filter";
import { Badge } from "@/components/admin/ui/badge";
import { requireUser } from "@/lib/auth";
import {
  chaveDia,
  chaveMes,
  DIA,
  dentro,
  inicios,
  intervalo,
  type Periodo,
  resolverPeriodo,
  whereData,
} from "@/lib/datas";
import { db } from "@/lib/db";
import { escopoProcessos } from "@/lib/permissoes";
import { STATUS_BADGE, statusLabel } from "@/lib/leads";
import { PROCESSO_STATUS_LABELS, SERVICO_LABELS } from "@/lib/processo-labels";
import { formatCurrency, formatDate, formatDateNotTime } from "@/lib/utils";

type SearchParams = { periodo?: string; de?: string; ate?: string };

const MAX_DIAS_POR_DIA = 92;
const EM_CURSO = ["ABERTO", "EM_CURSO", "AGUARDA_CLIENTE"] as const;

const soma = (lista: { amount: unknown }[]) =>
  lista.reduce((t, f) => t + Number(f.amount), 0);

// Variação percentual face ao período anterior. null = sem base de comparação.
function variacao(atual: number, anterior: number | null): number | null {
  if (anterior === null) return null;
  if (anterior === 0) return atual === 0 ? 0 : null;
  return Math.round(((atual - anterior) / anterior) * 100);
}

// Período imediatamente anterior, com a mesma duração. Sem limites claros, não há comparação.
function periodoAnterior(periodo: Periodo, agora: Date) {
  if (!periodo.de) return undefined;
  const fim = periodo.ate ?? agora;
  const duracao = fim.getTime() - periodo.de.getTime();
  if (duracao <= 0) return undefined;
  return { gte: new Date(periodo.de.getTime() - duracao), lt: periodo.de };
}

// Dados de CRM e finanças: só para administradores. Tudo respeita o período escolhido,
// exceto os alertas e as listas de acompanhamento, que mostram o estado atual.
async function dadosAdmin(periodo: Periodo) {
  const agora = new Date();
  const faixa = intervalo(periodo);
  const anterior = periodoAnterior(periodo, agora);
  const em14 = new Date(agora.getTime() + 14 * DIA);
  const ha14 = new Date(agora.getTime() - 14 * DIA);

  const [
    clientesTotal,
    clientesNovos,
    clientesNovosAnt,
    leadsAnt,
    processosPeriodo,
    emCursoTotal,
    semResponsavel,
    entregas,
    faturasPeriodo,
    faturasAnt,
    porCobrar,
    cargaAgentes,
    agentes,
    aguardam,
    prazosTotal,
    parados,
    processosPorServico,
  ] = await Promise.all([
    db.client.count(),
    db.client.count({ where: faixa ? { createdAt: faixa } : {} }),
    anterior
      ? db.client.count({ where: { createdAt: anterior } })
      : Promise.resolve(null),
    anterior
      ? db.contacto.count({ where: { criadoEm: anterior } })
      : Promise.resolve(null),
    db.processo.findMany({
      where: faixa ? { createdAt: faixa } : {},
      select: { status: true },
    }),
    db.processo.count({ where: { status: { in: [...EM_CURSO] } } }),
    db.processo.count({
      where: { status: { in: [...EM_CURSO] }, assigneeId: null },
    }),
    db.processo.findMany({
      where: {
        status: { in: [...EM_CURSO] },
        dueDate: { not: null, lte: em14 },
      },
      orderBy: { dueDate: "asc" },
      take: 5,
      select: {
        id: true,
        title: true,
        dueDate: true,
        client: { select: { name: true } },
      },
    }),
    db.invoice.findMany({
      where: faixa ? { OR: [{ issueDate: faixa }, { paidAt: faixa }] } : {},
      select: {
        amount: true,
        status: true,
        issueDate: true,
        paidAt: true,
        processo: { select: { client: { select: { id: true, name: true } } } },
      },
    }),
    anterior
      ? db.invoice.findMany({
          where: { OR: [{ issueDate: anterior }, { paidAt: anterior }] },
          select: { amount: true, status: true, issueDate: true, paidAt: true },
        })
      : Promise.resolve(null),
    // Faturas por cobrar neste momento (lista de acompanhamento, sem filtro de período).
    db.invoice.findMany({
      where: { status: { in: ["PENDENTE", "VENCIDA"] } },
      select: {
        id: true,
        number: true,
        amount: true,
        status: true,
        dueDate: true,
        issueDate: true,
        processo: { select: { client: { select: { name: true } } } },
      },
    }),
    db.processo.groupBy({
      by: ["assigneeId"],
      where: { status: { in: [...EM_CURSO] } },
      _count: { _all: true },
      _sum: { value: true },
    }),
    db.user.findMany({
      where: { ativo: true, role: { in: ["ADMIN", "AGENTE"] } },
      select: { id: true, nome: true },
    }),
    db.processo.findMany({
      where: { status: "AGUARDA_CLIENTE" },
      orderBy: { updatedAt: "asc" },
      take: 5,
      select: {
        id: true,
        title: true,
        updatedAt: true,
        client: { select: { name: true } },
      },
    }),
    db.processo.count({
      where: {
        status: { in: [...EM_CURSO] },
        dueDate: { not: null, lte: em14 },
      },
    }),
    db.processo.count({
      where: { status: { in: [...EM_CURSO] }, updatedAt: { lt: ha14 } },
    }),
    db.processo.groupBy({
      by: ["service"],
      where: faixa ? { createdAt: faixa } : {},
      _count: { _all: true },
    }),
  ]);

  // --- Processos por fase ---
  const porEstado = new Map<string, number>();
  for (const p of processosPeriodo)
    porEstado.set(p.status, (porEstado.get(p.status) ?? 0) + 1);
  const funil = [...EM_CURSO, "CONCLUIDO" as const].map((status) => ({
    status,
    label: PROCESSO_STATUS_LABELS[status],
    total: porEstado.get(status) ?? 0,
  }));

  // --- Finanças do período ---
  const emitidas = faturasPeriodo.filter(
    (f) => f.status !== "CANCELADA" && dentro(periodo, f.issueDate),
  );
  const pagas = faturasPeriodo.filter(
    (f) => f.status === "PAGA" && f.paidAt && dentro(periodo, f.paidAt),
  );
  const emitidasPorCobrar = emitidas.filter(
    (f) => f.status === "PENDENTE" || f.status === "VENCIDA",
  );

  const emitidasAnt = anterior
    ? (faturasAnt ?? []).filter(
        (f) =>
          f.status !== "CANCELADA" &&
          f.issueDate >= anterior.gte &&
          f.issueDate < anterior.lt,
      )
    : [];
  const pagasAnt = anterior
    ? (faturasAnt ?? []).filter(
        (f) =>
          f.status === "PAGA" &&
          f.paidAt &&
          f.paidAt >= anterior.gte &&
          f.paidAt < anterior.lt,
      )
    : [];

  // --- Faturas em atraso e antiguidade da dívida ---
  const atrasadas = porCobrar
    .filter((f) => f.status === "VENCIDA" || f.dueDate < agora)
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

  const idade = (f: { dueDate: Date }) =>
    Math.floor((agora.getTime() - f.dueDate.getTime()) / DIA);
  const em7 = new Date(agora.getTime() + 7 * DIA);
  const aVencer = porCobrar
    .filter(
      (f) => f.status !== "VENCIDA" && f.dueDate >= agora && f.dueDate <= em7,
    )
    .sort((x, y) => x.dueDate.getTime() - y.dueDate.getTime())
    .slice(0, 5);

  const faixasIdade = [
    {
      label: "Por vencer",
      valor: soma(
        porCobrar.filter((f) => f.dueDate >= agora && f.status !== "VENCIDA"),
      ),
    },
    {
      label: "1–30 dias",
      valor: soma(atrasadas.filter((f) => idade(f) <= 30)),
    },
    {
      label: "31–60 dias",
      valor: soma(atrasadas.filter((f) => idade(f) > 30 && idade(f) <= 60)),
    },
    { label: "+60 dias", valor: soma(atrasadas.filter((f) => idade(f) > 60)) },
  ];

  // --- Melhores clientes (valor faturado no período) ---
  const porCliente = new Map<string, { nome: string; valor: number }>();
  for (const f of emitidas) {
    const c = f.processo.client;
    const atual = porCliente.get(c.id) ?? { nome: c.name, valor: 0 };
    atual.valor += Number(f.amount);
    porCliente.set(c.id, atual);
  }
  const melhoresClientes = [...porCliente.entries()]
    .map(([id, v]) => ({ id, ...v }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 5);

  // --- Carga de trabalho por responsável ---
  const nomes = new Map(agentes.map((a) => [a.id, a.nome]));
  const carga = cargaAgentes
    .map((c) => ({
      id: c.assigneeId,
      nome: c.assigneeId
        ? (nomes.get(c.assigneeId) ?? "Utilizador inativo")
        : "Sem responsável",
      total: c._count._all,
      valor: Number(c._sum.value ?? 0),
    }))
    .sort((a, b) => b.total - a.total);

  const mixServicos = processosPorServico
    .map((s) => ({ service: SERVICO_LABELS[s.service], total: s._count._all }))
    .sort((a, b) => b.total - a.total);

  const faturado = soma(emitidas);
  const recebido = soma(pagas);

  return {
    clientesTotal,
    clientesNovos,
    processosTotal: processosPeriodo.length,
    emCursoTotal,
    semResponsavel,
    funil,
    entregas,
    faturado,
    recebido,
    porReceber: soma(emitidasPorCobrar),
    emitidas,
    pagas,
    atrasadas: atrasadas.slice(0, 5),
    totalAtrasadas: atrasadas.length,
    valorAtrasado: soma(atrasadas),
    faixasIdade,
    melhoresClientes,
    carga,
    mixServicos,
    aguardam,
    prazosTotal,
    aVencer,
    parados,
    deltas: {
      faturado: variacao(faturado, anterior ? soma(emitidasAnt) : null),
      recebido: variacao(recebido, anterior ? soma(pagasAnt) : null),
      clientes: variacao(clientesNovos, clientesNovosAnt),
      leads: leadsAnt,
    },
  };
}

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await requireUser();
  const isAdmin = user.role === "ADMIN";
  const periodo = resolverPeriodo(await searchParams);
  const k = inicios();

  const [doPeriodo, recentes, admin, meusProcessos, meusTotal] =
    await Promise.all([
      db.contacto.findMany({
        where: whereData(periodo),
        select: { criadoEm: true, destino: true, status: true },
        orderBy: { criadoEm: "asc" },
      }),
      db.contacto.findMany({ orderBy: { criadoEm: "desc" }, take: 6 }),
      isAdmin ? dadosAdmin(periodo) : Promise.resolve(null),
      // Agente e Consulta: os processos que lhes dizem respeito.
      isAdmin
        ? Promise.resolve(null)
        : db.processo.findMany({
            where: {
              AND: [escopoProcessos(user), { status: { in: [...EM_CURSO] } }],
            },
            orderBy: [
              { dueDate: { sort: "asc", nulls: "last" } },
              { createdAt: "desc" },
            ],
            take: 6,
            select: {
              id: true,
              title: true,
              status: true,
              dueDate: true,
              client: { select: { name: true } },
            },
          }),
      isAdmin
        ? Promise.resolve(0)
        : db.processo.count({
            where: {
              AND: [escopoProcessos(user), { status: { in: [...EM_CURSO] } }],
            },
          }),
    ]);

  // --- Leads do período ---
  const novas = doPeriodo.filter((l) => l.status === "NOVO").length;
  const convertidas = doPeriodo.filter((l) => l.status === "CONVERTIDO").length;
  const taxa = doPeriodo.length
    ? Math.round((convertidas / doPeriodo.length) * 100)
    : 0;

  // --- Interesses mais pedidos ---
  const contagem = new Map<string, number>();
  for (const l of doPeriodo) {
    const chave = l.destino || "Não indicado";
    contagem.set(chave, (contagem.get(chave) ?? 0) + 1);
  }
  const interesses = [...contagem.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([service, totalInteresse]) => ({ service, total: totalInteresse }));

  // --- Séries temporais (por dia, ou por mês se o período for longo) ---
  const datas = [
    ...doPeriodo.map((l) => l.criadoEm),
    ...(admin?.emitidas.map((f) => f.issueDate) ?? []),
    ...(admin?.pagas.map((f) => f.paidAt as Date) ?? []),
  ];
  const maisAntiga = datas.length
    ? new Date(Math.min(...datas.map((d) => d.getTime())))
    : k.hoje;
  const inicio = periodo.de ?? maisAntiga;
  const amanha = k.hoje.getTime() + DIA;
  const fim = new Date(Math.min(periodo.ate?.getTime() ?? amanha, amanha));
  const dias = Math.max(
    1,
    Math.round((fim.getTime() - inicio.getTime()) / DIA),
  );
  const porMes = dias > MAX_DIAS_POR_DIA;

  const chaves: string[] = [];
  if (porMes) {
    for (const d of datas) {
      const c = chaveMes(d);
      if (!chaves.includes(c)) chaves.push(c);
    }
  } else {
    for (let i = 0; i < dias; i++)
      chaves.push(chaveDia(new Date(inicio.getTime() + i * DIA)));
  }
  chaves.sort();
  const chave = (d: Date) => (porMes ? chaveMes(d) : chaveDia(d));
  const rotulo = (c: string) => c.split("-").reverse().join("/");

  const leadsPorChave = new Map<string, number>();
  for (const l of doPeriodo)
    leadsPorChave.set(
      chave(l.criadoEm),
      (leadsPorChave.get(chave(l.criadoEm)) ?? 0) + 1,
    );
  const pontos = chaves.map((c) => ({
    label: rotulo(c),
    leads: leadsPorChave.get(c) ?? 0,
  }));

  const receita = chaves.map((c) => ({
    month: rotulo(c),
    faturado: (admin?.emitidas ?? [])
      .filter((f) => chave(f.issueDate) === c)
      .reduce((s, f) => s + Number(f.amount), 0),
    recebido: (admin?.pagas ?? [])
      .filter((f) => f.paidAt && chave(f.paidAt) === c)
      .reduce((s, f) => s + Number(f.amount), 0),
  }));

  return (
    <div className="space-y-6 p-5 sm:p-6 lg:p-10">
      <PageHeader
        title="Dashboard"
        description={
          isAdmin
            ? "Visão geral do negócio: clientes, processos, faturação, equipa e leads. Os números seguem o período escolhido."
            : "Resumo das leads recebidas pelo site no período escolhido."
        }
      />

      <PeriodFilter basePath="/admin" periodo={periodo} />

      {/* KPIs gerais: todos seguem o período escolhido */}
      <section
        aria-label={`Resumo · ${periodo.rotulo}`}
        className={
          isAdmin && admin
            ? "grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6"
            : "grid grid-cols-2 gap-4 lg:grid-cols-4"
        }
      >
        <KpiCard
          icon={Inbox}
          label="Leads"
          value={doPeriodo.length}
          delta={
            admin ? variacao(doPeriodo.length, admin.deltas.leads) : undefined
          }
          hint={`${novas} por tratar · conversão ${taxa}%`}
          tone="primary"
        />
        {isAdmin && admin ? (
          <>
            <KpiCard
              icon={Users}
              label="Novos clientes"
              value={admin.clientesNovos}
              delta={admin.deltas.clientes}
              hint={`${admin.clientesTotal} no total`}
              tone="navy"
            />
            <KpiCard
              icon={Briefcase}
              label="Novos processos"
              value={admin.processosTotal}
              hint={`${admin.emCursoTotal} em curso · ${admin.semResponsavel} sem responsável`}
              tone="accent"
            />
            <KpiCard
              icon={FileText}
              label="Faturado"
              value={formatCurrency(admin.faturado)}
              delta={admin.deltas.faturado}
              hint={`${admin.emitidas.length} faturas emitidas`}
              tone="primary"
            />
            <KpiCard
              icon={Wallet}
              label="Recebido"
              value={formatCurrency(admin.recebido)}
              delta={admin.deltas.recebido}
              hint={
                admin.faturado > 0
                  ? `${Math.round((admin.recebido / admin.faturado) * 100)}% do faturado`
                  : `${admin.pagas.length} pagamentos`
              }
              tone="success"
            />
            <KpiCard
              icon={AlertTriangle}
              label="Por receber"
              value={formatCurrency(admin.porReceber)}
              hint={
                admin.totalAtrasadas
                  ? `${admin.totalAtrasadas} em atraso (${formatCurrency(admin.valorAtrasado)})`
                  : "Nada em atraso"
              }
              tone={admin.totalAtrasadas ? "danger" : "success"}
            />
          </>
        ) : (
          <>
            <KpiCard
              icon={Inbox}
              label="Por tratar"
              value={novas}
              tone="accent"
            />
            <KpiCard
              icon={Target}
              label="Convertidas"
              value={convertidas}
              hint={`Conversão ${taxa}%`}
              tone="success"
            />
            <KpiCard
              icon={Briefcase}
              label="Os meus processos"
              value={meusTotal}
              hint="Em curso, por ordem de prazo"
              tone="accent"
            />
          </>
        )}
      </section>

      {/* Alertas operacionais: estado atual, independente do período */}
      {isAdmin && admin && (
        <section
          aria-label="Alertas"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
        >
          <AlertaCard
            icon={UserX}
            titulo="Sem responsável"
            valor={admin.semResponsavel}
            texto="processos em curso por atribuir"
            href="/admin/processos"
            ativo={admin.semResponsavel > 0}
          />
          <AlertaCard
            icon={Hourglass}
            titulo="Parados há 14+ dias"
            valor={admin.parados}
            texto="processos em curso sem movimento"
            href="/admin/processos"
            ativo={admin.parados > 0}
          />
          <AlertaCard
            icon={CalendarClock}
            titulo="Prazos em 14 dias"
            valor={admin.prazosTotal}
            texto="processos com entrega a aproximar-se"
            href="/admin/processos"
            ativo={admin.prazosTotal > 0}
          />
          <AlertaCard
            icon={AlertTriangle}
            titulo="Faturas em atraso"
            valor={admin.totalAtrasadas}
            texto="por cobrar após o vencimento"
            href="/admin/faturas"
            ativo={admin.totalAtrasadas > 0}
          />
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-border bg-white p-6 shadow-soft">
          <h2 className="font-display text-base font-bold text-navy-700">
            Leads {porMes ? "por mês" : "por dia"}
          </h2>
          <p className="text-xs text-muted-foreground">
            Recebidas pelo formulário do site
          </p>
          <div className="mt-4">
            <LeadsTrendChart data={pontos} />
          </div>
        </section>
        <section className="rounded-2xl border border-border bg-white p-6 shadow-soft">
          <h2 className="font-display text-base font-bold text-navy-700">
            O que mais pedem
          </h2>
          <p className="text-xs text-muted-foreground">
            No período selecionado
          </p>
          <div className="mt-4">
            <ServiceDonut data={interesses} />
          </div>
        </section>
      </div>

      {isAdmin && admin && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
          <section className="rounded-2xl border border-border bg-white p-6 shadow-soft">
            <h2 className="font-display text-base font-bold text-navy-700">
              Faturado vs. recebido
            </h2>
            <p className="text-xs text-muted-foreground">
              {periodo.rotulo}, em Kwanzas
            </p>
            <div className="mt-4">
              <RevenueChart data={receita} />
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-white p-6 shadow-soft">
            <h2 className="font-display text-base font-bold text-navy-700">
              Processos por fase
            </h2>
            <p className="text-xs text-muted-foreground">
              Abertos em: {periodo.rotulo.toLowerCase()}
            </p>
            <ul className="mt-5 space-y-4">
              {admin.funil.map((row) => {
                const max = Math.max(...admin.funil.map((r) => r.total), 1);
                return (
                  <li key={row.status}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-navy-600">
                        {row.label}
                      </span>
                      <span className="font-semibold text-navy-700">
                        {row.total}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-navy-50">
                      <div
                        className={
                          row.status === "CONCLUIDO"
                            ? "h-full rounded-full bg-emerald-500"
                            : "h-full rounded-full bg-primary-500"
                        }
                        style={{ width: `${(row.total / max) * 100}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>

            <h3 className="mt-8 flex items-center gap-2 text-sm font-bold text-navy-700">
              <CalendarClock className="h-4 w-4 text-accent-600" /> Prazos nos
              próximos 14 dias{" "}
              <span className="text-xs font-normal text-muted-foreground">
                (agora)
              </span>
            </h3>
            {admin.entregas.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Nenhum prazo próximo.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {admin.entregas.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm"
                  >
                    <Link
                      href={`/admin/processos/${p.id}`}
                      className="min-w-0 hover:underline"
                    >
                      <span className="block truncate font-medium text-navy-700">
                        {p.title}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {p.client.name}
                      </span>
                    </Link>
                    <span className="shrink-0 text-xs font-semibold text-accent-600">
                      {p.dueDate ? formatDateNotTime(p.dueDate) : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {isAdmin && admin && (
        <>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <section className="rounded-2xl border border-border bg-white p-6 shadow-soft">
              <h2 className="font-display text-base font-bold text-navy-700">
                Serviços vendidos
              </h2>
              <p className="text-xs text-muted-foreground">
                Processos abertos em: {periodo.rotulo.toLowerCase()}
              </p>
              <div className="mt-4">
                <ServiceDonut
                  data={admin.mixServicos}
                  empty="Sem processos neste período."
                />
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-white p-6 shadow-soft">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-navy-700">
                  Carga por responsável
                </h2>
                <Link
                  href="/admin/processos"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700"
                >
                  Atribuir <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <p className="text-xs text-muted-foreground">
                Processos em curso agora
              </p>
              {admin.carga.length === 0 ? (
                <p className="mt-6 text-sm text-muted-foreground">
                  Nenhum processo em curso.
                </p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {admin.carga.map((c) => {
                    const max = Math.max(...admin.carga.map((r) => r.total), 1);
                    return (
                      <li key={c.id ?? "sem"}>
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span
                            className={
                              c.id
                                ? "truncate font-medium text-navy-600"
                                : "truncate font-medium text-accent-600"
                            }
                          >
                            {c.nome}
                          </span>
                          <span className="shrink-0 font-semibold text-navy-700">
                            {c.total}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-navy-50">
                          <div
                            className={
                              c.id
                                ? "h-full rounded-full bg-primary-500"
                                : "h-full rounded-full bg-accent-500"
                            }
                            style={{ width: `${(c.total / max) * 100}%` }}
                          />
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatCurrency(c.valor)} em carteira
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-border bg-white p-6 shadow-soft">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-navy-700">
                  Melhores clientes
                </h2>
                <Link
                  href="/admin/clientes"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700"
                >
                  Clientes <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <p className="text-xs text-muted-foreground">
                Por valor faturado · {periodo.rotulo}
              </p>
              {admin.melhoresClientes.length === 0 ? (
                <p className="mt-6 text-sm text-muted-foreground">
                  Sem faturação neste período.
                </p>
              ) : (
                <ol className="mt-4 divide-y divide-border">
                  {admin.melhoresClientes.map((c, i) => (
                    <li
                      key={c.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <Link
                        href={`/admin/clientes/${c.id}`}
                        className="flex min-w-0 items-center gap-3 hover:underline"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-50 text-xs font-bold text-navy-600">
                          {i + 1}
                        </span>
                        <span className="truncate text-sm font-semibold text-navy-700">
                          {c.nome}
                        </span>
                      </Link>
                      <span className="shrink-0 text-sm font-bold text-navy-700">
                        {formatCurrency(c.valor)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section className="rounded-2xl border border-border bg-white p-6 shadow-soft">
              <h2 className="font-display text-base font-bold text-navy-700">
                Antiguidade das dívidas
              </h2>
              <p className="text-xs text-muted-foreground">
                Faturas por cobrar agora, por tempo em atraso
              </p>
              <ul className="mt-5 space-y-4">
                {admin.faixasIdade.map((f, i) => {
                  const max = Math.max(
                    ...admin.faixasIdade.map((r) => r.valor),
                    1,
                  );
                  return (
                    <li key={f.label}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-navy-600">
                          {f.label}
                        </span>
                        <span className="font-semibold text-navy-700">
                          {formatCurrency(f.valor)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-navy-50">
                        <div
                          className={
                            i === 0
                              ? "h-full rounded-full bg-primary-500"
                              : i === 1
                                ? "h-full rounded-full bg-accent-400"
                                : "h-full rounded-full bg-red-500"
                          }
                          style={{ width: `${(f.valor / max) * 100}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="rounded-2xl border border-border bg-white p-6 shadow-soft">
              <h2 className="font-display text-base font-bold text-navy-700">
                Cobranças e pendências
              </h2>
              <p className="text-xs text-muted-foreground">
                O que exige atenção nos próximos dias
              </p>

              <h3 className="mt-5 flex items-center gap-2 text-sm font-bold text-navy-700">
                <Wallet className="h-4 w-4 text-primary-600" /> Faturas a vencer
                (7 dias)
              </h3>
              {admin.aVencer.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  Nenhuma fatura a vencer.
                </p>
              ) : (
                <ul className="mt-2 divide-y divide-border">
                  {admin.aVencer.map((f) => (
                    <li
                      key={f.id}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-navy-700">
                          {f.processo.client.name}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {f.number} · {formatCurrency(Number(f.amount))}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-primary-600">
                        {formatDateNotTime(f.dueDate)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <h3 className="mt-6 flex items-center gap-2 text-sm font-bold text-navy-700">
                <Hourglass className="h-4 w-4 text-accent-600" /> À espera do
                cliente
              </h3>
              {admin.aguardam.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  Nenhum processo à espera do cliente.
                </p>
              ) : (
                <ul className="mt-2 divide-y divide-border">
                  {admin.aguardam.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <Link
                        href={`/admin/processos/${p.id}`}
                        className="min-w-0 hover:underline"
                      >
                        <span className="block truncate font-medium text-navy-700">
                          {p.client.name}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {p.title}
                        </span>
                      </Link>
                      <span className="shrink-0 text-xs font-semibold text-accent-600">
                        desde {formatDateNotTime(p.updatedAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      {!isAdmin && meusProcessos && (
        <section className="rounded-2xl border border-border bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-navy-700">
              Os meus processos em curso
            </h2>
            <Link
              href="/admin/processos"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700"
            >
              Ver todos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {meusProcessos.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              Não tem processos em curso.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {meusProcessos.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <Link
                    href={`/admin/processos/${p.id}`}
                    className="min-w-0 hover:underline"
                  >
                    <span className="block truncate text-sm font-semibold text-navy-700">
                      {p.title}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {p.client.name}
                    </span>
                  </Link>
                  <span className="shrink-0 text-right text-xs">
                    <span className="block font-semibold text-navy-600">
                      {PROCESSO_STATUS_LABELS[p.status]}
                    </span>
                    {p.dueDate && (
                      <span className="text-accent-600">
                        Prazo {formatDateNotTime(p.dueDate)}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-border bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-navy-700">
              Últimas leads
            </h2>
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700"
            >
              Ver todas <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {recentes.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              Ainda não recebeu leads.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {recentes.map((l) => (
                <li
                  key={l.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-700">
                      {l.nome}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {l.destino || "Sem interesse indicado"} ·{" "}
                      {formatDate(l.criadoEm)}
                    </p>
                  </div>
                  <Badge variant={STATUS_BADGE[l.status]}>
                    {statusLabel[l.status]}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        {isAdmin && admin && (
          <section className="rounded-2xl border border-border bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-navy-700">
                Faturas por cobrar
              </h2>
              <Link
                href="/admin/faturas"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700"
              >
                Ver faturas <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {admin.atrasadas.length === 0 ? (
              <p className="mt-6 text-sm text-muted-foreground">
                Sem faturas em atraso. Bom trabalho!
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {admin.atrasadas.map((f) => (
                  <li
                    key={f.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy-700">
                        {f.number} · {f.processo.client.name}
                      </p>
                      <p className="truncate text-xs text-red-600">
                        Venceu em {formatDateNotTime(f.dueDate)}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-navy-700">
                      {formatCurrency(Number(f.amount))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function AlertaCard({
  icon: Icon,
  titulo,
  valor,
  texto,
  href,
  ativo,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  titulo: string;
  valor: number;
  texto: string;
  href: string;
  ativo: boolean;
}) {
  return (
    <Link
      href={href}
      className={
        ativo
          ? "flex items-center gap-4 rounded-2xl border border-accent-200 bg-accent-50/60 p-4 shadow-soft transition hover:border-accent-400"
          : "flex items-center gap-4 rounded-2xl border border-border bg-white p-4 shadow-soft transition hover:border-primary-200"
      }
    >
      <span
        className={
          ativo
            ? "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-100 text-accent-600"
            : "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"
        }
      >
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-bold text-navy-700">
          {valor} · {titulo}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {valor === 0 ? "Tudo em dia" : texto}
        </span>
      </span>
    </Link>
  );
}
