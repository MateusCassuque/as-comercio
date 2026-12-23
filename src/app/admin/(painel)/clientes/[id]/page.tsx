import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, MessageCircle } from "lucide-react";

import { db as prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import {
  escopoClientes,
  escopoProcessos,
  podeEscrever,
} from "@/lib/permissoes";
import { waLink } from "@/lib/leads";
import { STATUS_BADGE, statusLabel } from "@/lib/leads";
import { toInvoiceRow, summarizeInvoices } from "@/lib/invoice-rows";
import {
  PROCESSO_STATUS_BADGE,
  PROCESSO_STATUS_LABELS,
} from "@/lib/processo-labels";
import { SERVICO_LABELS } from "@/lib/processo-labels";
import { formatCurrency, formatDateNotTime } from "@/lib/utils";
import { Badge } from "@/components/admin/ui/badge";
import { Button } from "@/components/admin/ui/button";
import { PageHeader } from "@/components/admin/page-header";
import {
  BackLink,
  DefinitionRow,
  Section,
  Stat,
} from "@/components/admin/detalhe/bits";
import { EditClientButton } from "@/components/admin/detalhe/detail-actions";
import { InvoiceList } from "@/components/admin/detalhe/invoice-list";

export const metadata: Metadata = {
  title: "Cliente | Painel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const isAdmin = user.role === "ADMIN";
  const canEdit = podeEscrever(user.role);
  const { id } = await params;

  const client = await prisma.client.findFirst({
    where: { id, ...escopoClientes(user) },
    include: {
      // Cada utilizador só vê, na ficha, os processos que lhe dizem respeito.
      processos: {
        where: escopoProcessos(user),
        orderBy: { createdAt: "desc" },
        include: { assignee: { select: { nome: true } } },
      },
      contactos: { orderBy: { criadoEm: "desc" } },
    },
  });
  if (!client) notFound();

  // Faturas: só o administrador.
  const invoices = !isAdmin
    ? []
    : await prisma.invoice.findMany({
        where: { processo: { clientId: id } },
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
      });

  const invoiceRows = invoices.map(toInvoiceRow);
  const totals = summarizeInvoices(invoiceRows);
  const processosValue = client.processos
    .filter((p) => p.status !== "CANCELADO")
    .reduce((sum, p) => sum + Number(p.value), 0);

  return (
    <div className="p-5 sm:p-6 lg:p-10">
      <BackLink href="/admin/clientes">Voltar aos clientes</BackLink>

      <PageHeader
        title={client.name}
        description={`Cliente desde ${formatDateNotTime(client.createdAt)}`}
      >
        {client.phone && (
          <Button variant="outline" size="sm" asChild>
            <a
              href={waLink(client.phone)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </Button>
        )}
        {canEdit && <EditClientButton client={client} />}
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Processos" value={client.processos.length} />
        {isAdmin && (
          <>
            <Stat label="Faturado" value={formatCurrency(totals.invoiced)} />
            <Stat
              label="Recebido"
              value={formatCurrency(totals.received)}
              tone="success"
            />
            <Stat
              label="Por receber"
              value={formatCurrency(totals.outstanding)}
              tone={totals.outstanding > 0 ? "warning" : "default"}
            />
          </>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[360px_1fr]">
        <div className="space-y-6">
          <Section title="Dados do cliente">
            <dl className="divide-y divide-border px-6 py-2">
              <DefinitionRow label="Telefone">
                {client.phone ? (
                  <a
                    href={`tel:${client.phone}`}
                    className="text-primary-700 hover:underline"
                  >
                    {client.phone}
                  </a>
                ) : (
                  "—"
                )}
              </DefinitionRow>
              <DefinitionRow label="E-mail">
                {client.email ? (
                  <a
                    href={`mailto:${client.email}`}
                    className="break-all text-primary-700 hover:underline"
                  >
                    {client.email}
                  </a>
                ) : (
                  "—"
                )}
              </DefinitionRow>
              <DefinitionRow label="Empresa">
                {client.company || "—"}
              </DefinitionRow>
              <DefinitionRow label="NIF / BI">
                {client.taxId || "—"}
              </DefinitionRow>
              <DefinitionRow label="Morada">
                {client.address || "—"}
              </DefinitionRow>
            </dl>
            {client.notes && (
              <div className="border-t border-border px-6 py-4">
                <p className="text-xs font-semibold text-muted-foreground">
                  Descrição
                </p>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-navy-700">
                  {client.notes}
                </p>
              </div>
            )}
          </Section>

          <p className="px-1 text-xs text-muted-foreground">
            Valor total dos processos (sem cancelados):{" "}
            <strong className="text-navy-700">
              {formatCurrency(processosValue)}
            </strong>
          </p>
        </div>

        <div className="space-y-6">
          <Section title="Processos" count={client.processos.length}>
            {client.processos.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-muted-foreground">
                Este cliente ainda não tem processos.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {client.processos.map((processo) => (
                  <li key={processo.id}>
                    <Link
                      href={`/admin/processos/${processo.id}`}
                      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-4 transition-colors hover:bg-primary-50/40"
                    >
                      <div className="min-w-0">
                        <p className="font-display font-bold text-navy-700">
                          {processo.title}
                        </p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                          {SERVICO_LABELS[processo.service]}
                          {processo.location ? ` · ${processo.location}` : ""}
                          {processo.assignee
                            ? ` · ${processo.assignee.nome}`
                            : ""}
                          {processo.dueDate && (
                            <span className="inline-flex items-center gap-1">
                              <CalendarClock className="h-3.5 w-3.5" />
                              Entrega {formatDateNotTime(processo.dueDate)}
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={PROCESSO_STATUS_BADGE[processo.status]}>
                          {PROCESSO_STATUS_LABELS[processo.status]}
                        </Badge>
                        <span className="min-w-[110px] text-right font-display font-bold text-navy-700">
                          {formatCurrency(Number(processo.value))}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Contactos recebidos" count={client.contactos.length}>
            {client.contactos.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-muted-foreground">
                Este cliente não veio de nenhuma lead do site.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {client.contactos.map((c) => (
                  <li
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy-700">
                        {c.destino || "Sem interesse indicado"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {formatDateNotTime(c.criadoEm)}
                        {c.mensagem ? ` · ${c.mensagem}` : ""}
                      </p>
                    </div>
                    <Badge variant={STATUS_BADGE[c.status]}>
                      {statusLabel[c.status]}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {isAdmin && (
            <Section title="Faturas" count={invoiceRows.length}>
              <InvoiceList
                invoices={invoiceRows}
                showProcesso
                emptyText="Este cliente ainda não tem faturas."
              />
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}
