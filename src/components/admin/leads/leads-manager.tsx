"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Loader2,
  MessageCircle,
  Phone,
  Trash2,
  UserCheck,
  UserPlus,
} from "lucide-react";

import { Badge } from "@/components/admin/ui/badge";
import { Button } from "@/components/admin/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/admin/ui/dialog";
import { Select } from "@/components/admin/ui/select";
import { Textarea } from "@/components/admin/ui/textarea";
import { STATUS_BADGE, statusLabel, todosStatus, waLink } from "@/lib/leads";
import { formatDate } from "@/lib/utils";
import {
  convertLeadToClient,
  deleteLead,
  saveLeadNotes,
  updateLeadStatus,
} from "@/app/admin/(painel)/leads/actions";
import type { LeadStatus } from "@prisma/client";

export interface LeadRow {
  id: string;
  nome: string;
  telefone: string | null;
  destino: string | null;
  mensagem: string;
  status: LeadStatus;
  notas: string | null;
  clienteId: string | null;
  criadoEm: string;
}

interface Props {
  leads: LeadRow[];
  /** Administradores podem converter em cliente e eliminar. */
  isAdmin: boolean;
  /** Agentes também convertem leads em clientes. */
  canConvert?: boolean;
}

export function LeadsManager({ leads, isAdmin, canConvert = false }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notas, setNotas] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selected = leads.find((l) => l.id === selectedId) ?? null;

  const run = async (
    task: () => Promise<unknown>,
    success?: string,
    after?: () => void,
  ) => {
    setError(null);
    setMessage(null);
    setPending(true);
    try {
      await task();
      if (success) setMessage(success);
      router.refresh();
      after?.();
    } catch (err) {
      console.error(err);
      setError("Não foi possível concluir a ação. Tente novamente.");
    } finally {
      setPending(false);
    }
  };

  const open = (lead: LeadRow) => {
    setSelectedId(lead.id);
    setNotas(lead.notas ?? "");
    setMessage(null);
    setError(null);
  };

  if (leads.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 text-center text-sm text-muted-foreground">
        Nenhuma lead encontrada com estes filtros.
      </div>
    );
  }

  const statusSelect = (lead: LeadRow) => (
    <Select
      aria-label={`Estado de ${lead.nome}`}
      value={lead.status}
      disabled={pending}
      className="h-9 min-w-[140px] text-xs font-semibold"
      onChange={(e) => run(() => updateLeadStatus(lead.id, e.target.value))}
    >
      {todosStatus.map((s) => (
        <option key={s} value={s}>
          {statusLabel[s]}
        </option>
      ))}
    </Select>
  );

  return (
    <>
      {/* Telemóvel: cartões */}
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white shadow-soft md:hidden">
        {leads.map((lead) => (
          <li key={lead.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => open(lead)}
                className="min-w-0 text-left"
              >
                <span className="block truncate font-display text-base font-bold text-navy-700">
                  {lead.nome}
                </span>
                <span className="block truncate text-sm text-muted-foreground">
                  {lead.telefone || "Sem telefone"}
                </span>
              </button>
              <Badge variant={STATUS_BADGE[lead.status]}>
                {statusLabel[lead.status]}
              </Badge>
            </div>
            <p className="mt-2 text-sm text-navy-600">
              {lead.destino || "Sem interesse indicado"}
              <span className="text-muted-foreground">
                {" "}
                · {formatDate(lead.criadoEm)}
              </span>
            </p>
            {lead.mensagem && (
              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                {lead.mensagem}
              </p>
            )}
            <Button
              variant="outline"
              size="sm"
              className="mt-4 w-full"
              onClick={() => open(lead)}
            >
              Abrir lead
            </Button>
          </li>
        ))}
      </ul>

      {/* Ecrãs médios e grandes: tabela */}
      <div className="hidden overflow-x-auto rounded-2xl border border-border bg-white shadow-soft md:block">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/60 text-xs font-semibold text-muted-foreground">
              <th className="px-5 py-3">Contacto</th>
              <th className="px-5 py-3">Interesse</th>
              <th className="px-5 py-3">Estado</th>
              <th className="px-5 py-3">Recebida</th>
              <th className="px-5 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr
                key={lead.id}
                className="border-b border-border last:border-0 hover:bg-primary-50/40"
              >
                <td className="px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => open(lead)}
                    className="text-left"
                  >
                    <span className="block font-semibold text-navy-700 hover:text-primary-700">
                      {lead.nome}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {lead.telefone || "Sem telefone"}
                    </span>
                  </button>
                </td>
                <td className="px-5 py-3.5 text-navy-600">
                  {lead.destino || "—"}
                </td>
                <td className="px-5 py-3.5">{statusSelect(lead)}</td>
                <td className="px-5 py-3.5 text-muted-foreground">
                  {formatDate(lead.criadoEm)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <Button variant="ghost" size="sm" onClick={() => open(lead)}>
                    Abrir
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(o) => !o && setSelectedId(null)}
      >
        <DialogContent className="max-w-xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.nome}</DialogTitle>
                <DialogDescription>
                  {selected.destino || "Sem interesse indicado"} · recebida a{" "}
                  {formatDate(selected.criadoEm)}
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-wrap items-center gap-2">
                {selected.telefone && (
                  <>
                    <Button variant="outline" size="sm" asChild>
                      <a href={`tel:${selected.telefone.replace(/\s/g, "")}`}>
                        <Phone className="h-4 w-4" /> {selected.telefone}
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <a
                        href={waLink(
                          selected.telefone,
                          `Olá ${selected.nome}, fala a AS Comércio Geral.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="h-4 w-4" /> WhatsApp
                      </a>
                    </Button>
                  </>
                )}
                <div className="ml-auto">{statusSelect(selected)}</div>
              </div>

              {selected.mensagem && (
                <div className="whitespace-pre-wrap rounded-xl bg-muted/70 p-4 text-sm leading-relaxed text-navy-700">
                  {selected.mensagem}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="lead-notas"
                  className="text-sm font-semibold text-navy-700"
                >
                  Notas internas
                </label>
                <Textarea
                  id="lead-notas"
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  placeholder="Ex.: ligar na quinta, pediu orçamento…"
                  maxLength={2000}
                />
                <Button
                  size="sm"
                  variant="primary"
                  disabled={pending}
                  onClick={() =>
                    run(
                      () => saveLeadNotes(selected.id, notas),
                      "Notas guardadas.",
                    )
                  }
                >
                  Guardar notas
                </Button>
              </div>

              {(isAdmin || canConvert) && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  {selected.clienteId ? (
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/admin/clientes/${selected.clienteId}`}>
                        <UserCheck className="h-4 w-4" /> Ver cliente
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      variant="teal"
                      size="sm"
                      disabled={pending}
                      onClick={() =>
                        run(async () => {
                          const r = await convertLeadToClient(selected.id);
                          setMessage(
                            r.created
                              ? "Cliente criado e lead marcada como convertida."
                              : "Já existia um cliente com este telefone: lead ligada a ele e marcada como convertida.",
                          );
                        })
                      }
                    >
                      {pending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <UserPlus className="h-4 w-4" />
                      )}
                      Converter em cliente
                    </Button>
                  )}
                  {isAdmin && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                      disabled={pending}
                      onClick={() => {
                        if (
                          window.confirm(
                            "Eliminar esta lead de forma permanente?",
                          )
                        ) {
                          run(
                            () => deleteLead(selected.id),
                            undefined,
                            () => setSelectedId(null),
                          );
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" /> Eliminar
                    </Button>
                  )}
                </div>
              )}

              {message && (
                <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                  {message}
                </p>
              )}
              {error && (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
                  {error}
                </p>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
