"use client";

import { useState } from "react";
import Link from "next/link";
import type { Client } from "@prisma/client";
import {
  CalendarClock,
  Pencil,
  Plus,
  Trash2,
  User,
  UserCheck,
} from "lucide-react";

import { Button } from "@/components/admin/ui/button";
import { Badge } from "@/components/admin/ui/badge";
import {
  ProcessoFormDialog,
  type ProcessoFormData,
  type ResponsavelOption,
} from "@/components/admin/processos/processo-form-dialog";
import { AtribuirSelect } from "@/components/admin/processos/atribuir-select";
import { ResponsavelFilter } from "@/components/admin/processos/responsavel-filter";
import { Pagination } from "@/components/admin/pagination";
import { SearchForm } from "@/components/admin/list-toolbar";
import {
  CardActions,
  RowActions,
  STICKY_TD,
  STICKY_TH,
  type RowAction,
} from "@/components/admin/row-actions";
import { deleteProcesso } from "@/app/admin/(painel)/processos/actions";
import {
  PROCESSO_STATUS_LABELS,
  PROCESSO_STATUS_BADGE,
  PRIORITY_LABELS,
  PRIORITY_BADGE,
} from "@/lib/processo-labels";
import { SERVICO_LABELS } from "@/lib/processo-labels";
import { formatCurrency, formatDateNotTime } from "@/lib/utils";

export type ProcessoRow = ProcessoFormData & {
  client: { name: string };
  assignee: { nome: string } | null;
};

interface ProcessosTableProps {
  processos: ProcessoRow[];
  clients: Client[];
  q: string;
  estado: string;
  page: number;
  totalPages: number;
  total: number;
  canEdit: boolean;
  /** Só administradores eliminam. */
  canDelete?: boolean;
  /** Lista de utilizadores: só vem preenchida para administradores (atribuir e filtrar). */
  users?: ResponsavelOption[];
  resp?: string;
}

export function ProcessosTable({
  processos,
  clients,
  q,
  estado,
  page,
  totalPages,
  total,
  canEdit,
  canDelete = false,
  users,
  resp = "",
}: ProcessosTableProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProcesso, setEditingProcesso] = useState<ProcessoRow | null>(
    null,
  );
  const [busy, setBusy] = useState(false);

  const handleNew = () => {
    setEditingProcesso(null);
    setDialogOpen(true);
  };

  const handleEdit = (processo: ProcessoRow) => {
    setEditingProcesso(processo);
    setDialogOpen(true);
  };

  const handleDelete = async (processo: ProcessoRow) => {
    const confirmed = window.confirm(
      `Eliminar o processo "${processo.title}"? Isto também remove as faturas associadas.`,
    );
    if (!confirmed) return;

    setBusy(true);
    try {
      await deleteProcesso(processo.id);
    } catch (error) {
      console.error(error);
      window.alert("Não foi possível eliminar o processo.");
    } finally {
      setBusy(false);
    }
  };

  const actionsFor = (processo: ProcessoRow): RowAction[] => [
    {
      label: "Editar",
      icon: Pencil,
      tone: "primary",
      onClick: () => handleEdit(processo),
    },
    ...(canDelete
      ? [
          {
            label: "Eliminar",
            icon: Trash2,
            tone: "danger" as const,
            disabled: busy,
            onClick: () => handleDelete(processo),
          },
        ]
      : []),
  ];

  return (
    <div className="rounded-2xl border border-border bg-white shadow-soft">
      <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
        <SearchForm
          q={q}
          basePath="/admin/processos"
          hidden={{ estado, resp }}
          placeholder="Pesquisar por título ou cliente…"
        />
        {users && (
          <ResponsavelFilter
            users={users}
            resp={resp}
            params={{ q, estado, resp }}
          />
        )}
        {canEdit && (
          <Button
            variant="teal"
            onClick={handleNew}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Novo processo
          </Button>
        )}
      </div>

      {processos.length === 0 ? (
        <div className="flex h-40 items-center justify-center px-6 text-center text-sm text-muted-foreground">
          {q || estado
            ? "Nenhum processo encontrado com estes filtros."
            : "Ainda não há processos registados."}
        </div>
      ) : (
        <>
          {/* Telemóvel: cartões */}
          <ul className="divide-y divide-border md:hidden">
            {processos.map((processo) => (
              <li key={processo.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <Link
                    href={`/admin/processos/${processo.id}`}
                    className="font-display text-base font-bold text-navy-700 hover:text-primary-700 hover:underline"
                  >
                    {processo.title}
                  </Link>
                  <p className="shrink-0 font-display text-base font-bold text-navy-700">
                    {formatCurrency(processo.value)}
                  </p>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-navy-600">
                  <User className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  {processo.client.name}
                  <span className="text-muted-foreground">
                    · {SERVICO_LABELS[processo.service]}
                    {processo.location ? ` · ${processo.location}` : ""}
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge variant={PROCESSO_STATUS_BADGE[processo.status]}>
                    {PROCESSO_STATUS_LABELS[processo.status]}
                  </Badge>
                  <Badge variant={PRIORITY_BADGE[processo.priority]}>
                    {PRIORITY_LABELS[processo.priority]}
                  </Badge>
                  {processo.dueDate && (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <CalendarClock className="h-3.5 w-3.5" />
                      Entrega {formatDateNotTime(processo.dueDate)}
                    </span>
                  )}
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <UserCheck className="h-3.5 w-3.5" />
                  {users ? (
                    <AtribuirSelect
                      processoId={processo.id}
                      assigneeId={processo.assigneeId}
                      users={users}
                    />
                  ) : (
                    <>Responsável: {processo.assignee?.nome ?? "—"}</>
                  )}
                </p>
                {canEdit && (
                  <CardActions
                    actions={actionsFor(processo)}
                    subject={processo.title}
                  />
                )}
              </li>
            ))}
          </ul>

          {/* Ecrãs médios e grandes: tabela com a coluna de ações fixa */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted text-xs font-semibold text-muted-foreground">
                  <th className="px-5 py-3">Processo</th>
                  <th className="px-5 py-3">Cliente</th>
                  <th className="px-5 py-3">Serviço</th>
                  <th className="px-5 py-3">Estado</th>
                  <th className="px-5 py-3">Responsável</th>
                  <th className="px-5 py-3">Prioridade</th>
                  <th className="px-5 py-3">Valor</th>
                  {canEdit && <th className={STICKY_TH}>Ações</th>}
                </tr>
              </thead>
              <tbody>
                {processos.map((processo) => (
                  <tr
                    key={processo.id}
                    className="group border-b border-border last:border-0 hover:bg-primary-50/40"
                  >
                    <td className="px-5 py-3.5 font-medium">
                      <Link
                        href={`/admin/processos/${processo.id}`}
                        className="text-navy-700 hover:text-primary-700 hover:underline"
                      >
                        {processo.title}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-navy-600">
                      <Link
                        href={`/admin/clientes/${processo.clientId}`}
                        className="hover:text-primary-700 hover:underline"
                      >
                        {processo.client.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {SERVICO_LABELS[processo.service]}
                      {processo.location ? (
                        <span className="block text-xs">
                          {processo.location}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={PROCESSO_STATUS_BADGE[processo.status]}>
                        {PROCESSO_STATUS_LABELS[processo.status]}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-navy-600">
                      {users ? (
                        <AtribuirSelect
                          processoId={processo.id}
                          assigneeId={processo.assigneeId}
                          users={users}
                        />
                      ) : (
                        (processo.assignee?.nome ?? (
                          <span className="text-muted-foreground">—</span>
                        ))
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={PRIORITY_BADGE[processo.priority]}>
                        {PRIORITY_LABELS[processo.priority]}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-navy-700">
                      {formatCurrency(processo.value)}
                    </td>
                    {canEdit && (
                      <td className={STICKY_TD}>
                        <RowActions
                          actions={actionsFor(processo)}
                          subject={processo.title}
                        />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Pagination
        basePath="/admin/processos"
        page={page}
        totalPages={totalPages}
        total={total}
        params={{ q, estado }}
      />

      <ProcessoFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        processo={editingProcesso}
        clients={clients}
        users={users}
      />
    </div>
  );
}
