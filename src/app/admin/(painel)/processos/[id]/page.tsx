import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { db as prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import {
  escopoClientes,
  escopoProcessos,
  podeEscrever,
} from "@/lib/permissoes";
import { toInvoiceRow, summarizeInvoices } from "@/lib/invoice-rows";
import {
  PRIORITY_BADGE,
  PRIORITY_LABELS,
  PROCESSO_STATUS_BADGE,
  PROCESSO_STATUS_LABELS,
} from "@/lib/processo-labels";
import { SERVICO_LABELS } from "@/lib/processo-labels";
import { formatCurrency, formatDateNotTime } from "@/lib/utils";
import { Badge } from "@/components/admin/ui/badge";
import { PageHeader } from "@/components/admin/page-header";
import {
  BackLink,
  DefinitionRow,
  Section,
  Stat,
} from "@/components/admin/detalhe/bits";
import { EditProcessoButton } from "@/components/admin/detalhe/detail-actions";
import { EstadoSelect } from "@/components/admin/detalhe/estado-select";
import { AtribuirSelect } from "@/components/admin/processos/atribuir-select";
import { InvoiceList } from "@/components/admin/detalhe/invoice-list";

export const metadata: Metadata = {
  title: "Processo | Painel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ProcessoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const isAdmin = user.role === "ADMIN";
  const canEdit = podeEscrever(user.role);
  const { id } = await params;

  const [processo, faturas, clients, utilizadores] = await Promise.all([
    prisma.processo.findFirst({
      where: { id, ...escopoProcessos(user) },
      include: {
        client: true,
        assignee: { select: { nome: true } },
        createdBy: { select: { nome: true } },
      },
    }),
    // As faturas são só do administrador.
    isAdmin
      ? prisma.invoice.findMany({
          where: { processoId: id },
          include: {
            processo: {
              select: {
                title: true,
                client: {
                  select: { name: true, phone: true, email: true, taxId: true },
                },
              },
            },
          },
          orderBy: { issueDate: "desc" },
        })
      : Promise.resolve([]),
    canEdit
      ? prisma.client.findMany({
          where: escopoClientes(user),
          orderBy: { name: "asc" },
        })
      : Promise.resolve([]),
    isAdmin
      ? prisma.user.findMany({
          where: { ativo: true },
          orderBy: { nome: "asc" },
          select: { id: true, nome: true, role: true },
        })
      : Promise.resolve(null),
  ]);
  if (!processo) notFound();

  const invoiceRows = faturas.map(toInvoiceRow);
  const totals = summarizeInvoices(invoiceRows);
  const value = Number(processo.value);
  const toInvoice = Math.max(value - totals.invoiced, 0);

  return (
    <div className="p-5 sm:p-6 lg:p-10">
      <BackLink href="/admin/processos">Voltar aos processos</BackLink>

      <PageHeader
        title={processo.title}
        description={`${SERVICO_LABELS[processo.service]} · criado a ${formatDateNotTime(processo.createdAt)}`}
      >
        {!canEdit && (
          <Badge variant={PROCESSO_STATUS_BADGE[processo.status]}>
            {PROCESSO_STATUS_LABELS[processo.status]}
          </Badge>
        )}
        <Badge variant={PRIORITY_BADGE[processo.priority]}>
          Prioridade {PRIORITY_LABELS[processo.priority].toLowerCase()}
        </Badge>
        {canEdit && (
          <EstadoSelect processoId={processo.id} status={processo.status} />
        )}
        {canEdit && (
          <EditProcessoButton
            clients={clients}
            users={utilizadores ?? undefined}
            processo={{
              id: processo.id,
              title: processo.title,
              description: processo.description,
              clientId: processo.clientId,
              service: processo.service,
              status: processo.status,
              priority: processo.priority,
              value,
              startDate: processo.startDate,
              dueDate: processo.dueDate,
              location: processo.location,
              assigneeId: processo.assigneeId,
            }}
          />
        )}
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Valor do processo" value={formatCurrency(value)} />
        {isAdmin && (
          <>
            <Stat label="Faturado" value={formatCurrency(totals.invoiced)} />
            <Stat
              label="Recebido"
              value={formatCurrency(totals.received)}
              tone="success"
            />
            <Stat
              label="Por faturar"
              value={formatCurrency(toInvoice)}
              tone={toInvoice > 0 ? "warning" : "default"}
            />
          </>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[360px_1fr]">
        <Section title="Detalhes do processo">
          <dl className="divide-y divide-border px-6 py-2">
            <DefinitionRow label="Cliente">
              <Link
                href={`/admin/clientes/${processo.clientId}`}
                className="text-primary-700 hover:underline"
              >
                {processo.client.name}
              </Link>
            </DefinitionRow>
            {processo.client.company && (
              <DefinitionRow label="Empresa">
                {processo.client.company}
              </DefinitionRow>
            )}
            <DefinitionRow label="Responsável">
              {utilizadores ? (
                <AtribuirSelect
                  processoId={processo.id}
                  assigneeId={processo.assigneeId}
                  users={utilizadores}
                />
              ) : (
                (processo.assignee?.nome ?? "Sem responsável")
              )}
            </DefinitionRow>
            {processo.assignedAt && (
              <DefinitionRow label="Atribuído em">
                {formatDateNotTime(processo.assignedAt)}
              </DefinitionRow>
            )}
            {processo.createdBy && (
              <DefinitionRow label="Registado por">
                {processo.createdBy.nome}
              </DefinitionRow>
            )}
            <DefinitionRow label="Serviço">
              {SERVICO_LABELS[processo.service]}
            </DefinitionRow>
            {processo.location && (
              <DefinitionRow label="Local de entrega / execução">
                {processo.location}
              </DefinitionRow>
            )}
            <DefinitionRow label="Abertura">
              {processo.startDate ? formatDateNotTime(processo.startDate) : "—"}
            </DefinitionRow>
            <DefinitionRow label="Prazo de entrega">
              {processo.dueDate ? formatDateNotTime(processo.dueDate) : "—"}
            </DefinitionRow>
          </dl>
          {processo.description && (
            <div className="border-t border-border px-6 py-4">
              <p className="text-xs font-semibold text-muted-foreground">
                Descrição
              </p>
              <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-navy-700">
                {processo.description}
              </p>
            </div>
          )}
        </Section>

        {isAdmin ? (
          <Section title="Faturas deste processo" count={invoiceRows.length}>
            <InvoiceList
              invoices={invoiceRows}
              emptyText="Este processo ainda não tem faturas."
            />
          </Section>
        ) : (
          <Section title="Notas do processo">
            <p className="px-6 py-6 text-sm text-muted-foreground">
              As faturas e os valores faturados são geridos pelo administrador.
            </p>
          </Section>
        )}
      </div>
    </div>
  );
}
