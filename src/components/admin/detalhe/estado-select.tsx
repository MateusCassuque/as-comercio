"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import type { ProcessoStatus } from "@prisma/client";

import { PROCESSO_STATUS_LABELS } from "@/lib/processo-labels";
import { PROCESSO_STATUS_VALUES } from "@/lib/validations/processo";
import { updateProcessoStatus } from "@/app/admin/(painel)/processos/actions";

/** Mudança rápida de estado do processo. */
export function EstadoSelect({
  processoId,
  status,
}: {
  processoId: string;
  status: ProcessoStatus;
}) {
  const [valor, setValor] = useState<ProcessoStatus>(status);
  const [pending, iniciar] = useTransition();

  const mudar = (novo: ProcessoStatus) => {
    const anterior = valor;
    setValor(novo);
    iniciar(async () => {
      try {
        await updateProcessoStatus(processoId, novo);
      } catch (error) {
        console.error(error);
        setValor(anterior);
        window.alert("Não foi possível alterar o estado.");
      }
    });
  };

  return (
    <span className="inline-flex items-center gap-1.5">
      <select
        value={valor}
        disabled={pending}
        onChange={(e) => mudar(e.target.value as ProcessoStatus)}
        aria-label="Estado do processo"
        className="rounded-lg border border-border bg-white px-3 py-2 text-sm font-semibold text-navy-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:opacity-60"
      >
        {PROCESSO_STATUS_VALUES.map((s) => (
          <option key={s} value={s}>
            {PROCESSO_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      {pending && (
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      )}
    </span>
  );
}
