"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";

import { PERFIL_LABEL } from "@/lib/permissoes";
import { assignProcesso } from "@/app/admin/(painel)/processos/actions";
import type { ResponsavelOption } from "@/components/admin/processos/processo-form-dialog";

interface AtribuirSelectProps {
  processoId: string;
  assigneeId: string | null;
  users: ResponsavelOption[];
  className?: string;
}

/** Escolha rápida do responsável (administrador): grava logo ao mudar. */
export function AtribuirSelect({
  processoId,
  assigneeId,
  users,
  className,
}: AtribuirSelectProps) {
  const [valor, setValor] = useState(assigneeId ?? "");
  const [pending, iniciar] = useTransition();

  const mudar = (novo: string) => {
    const anterior = valor;
    setValor(novo);
    iniciar(async () => {
      try {
        await assignProcesso(processoId, novo || null);
      } catch (error) {
        console.error(error);
        setValor(anterior);
        window.alert("Não foi possível atribuir o processo.");
      }
    });
  };

  return (
    <span className="inline-flex items-center gap-1.5">
      <select
        value={valor}
        disabled={pending}
        onChange={(e) => mudar(e.target.value)}
        aria-label="Responsável pelo processo"
        className={
          className ??
          "max-w-[180px] rounded-lg border border-border bg-white px-2 py-1.5 text-xs font-medium text-navy-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:opacity-60"
        }
      >
        <option value="">Sem responsável</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.nome} ({PERFIL_LABEL[u.role]})
          </option>
        ))}
      </select>
      {pending && (
        <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
      )}
    </span>
  );
}
