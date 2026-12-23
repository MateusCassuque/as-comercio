"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import type { Client } from "@prisma/client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/admin/ui/dialog";
import { Button } from "@/components/admin/ui/button";
import { Input } from "@/components/admin/ui/input";
import { Textarea } from "@/components/admin/ui/textarea";
import { Label } from "@/components/admin/ui/label";
import { Select } from "@/components/admin/ui/select";
import {
  processoSchema,
  type ProcessoValues,
  PROCESSO_STATUS_VALUES,
  PRIORITY_VALUES,
} from "@/lib/validations/processo";
import { PROCESSO_STATUS_LABELS, PRIORITY_LABELS } from "@/lib/processo-labels";
import { SERVICOS, SERVICO_LABELS } from "@/lib/processo-labels";
import { PERFIL_LABEL } from "@/lib/permissoes";
import { toDateInput } from "@/lib/idade";
import {
  createProcesso,
  updateProcesso,
} from "@/app/admin/(painel)/processos/actions";

export interface ResponsavelOption {
  id: string;
  nome: string;
  role: "ADMIN" | "AGENTE" | "VIEWER";
}

export interface ProcessoFormData {
  id: string;
  title: string;
  description: string | null;
  clientId: string;
  service: ProcessoValues["service"];
  status: ProcessoValues["status"];
  priority: ProcessoValues["priority"];
  value: number;
  startDate: Date | null;
  dueDate: Date | null;
  location: string | null;
  assigneeId: string | null;
}

interface ProcessoFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  processo?: ProcessoFormData | null;
  clients: Client[];
  /** Só o administrador recebe esta lista e pode atribuir o processo. */
  users?: ResponsavelOption[];
}

const EMPTY_VALUES: ProcessoValues = {
  title: "",
  description: "",
  clientId: "",
  service: "VENDA",
  status: "ABERTO",
  priority: "MEDIA",
  value: 0,
  startDate: "",
  dueDate: "",
  location: "",
  assigneeId: "",
};

const toDateInputValue = toDateInput;

export function ProcessoFormDialog({
  open,
  onOpenChange,
  processo,
  clients,
  users,
}: ProcessoFormDialogProps) {
  const isEditing = Boolean(processo);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProcessoValues>({
    resolver: zodResolver(processoSchema),
    defaultValues: EMPTY_VALUES,
  });

  useEffect(() => {
    if (open) {
      reset(
        processo
          ? {
              title: processo.title,
              description: processo.description ?? "",
              clientId: processo.clientId,
              service: processo.service,
              status: processo.status,
              priority: processo.priority,
              value: processo.value,
              startDate: toDateInputValue(processo.startDate),
              dueDate: toDateInputValue(processo.dueDate),
              location: processo.location ?? "",
              assigneeId: processo.assigneeId ?? "",
            }
          : EMPTY_VALUES,
      );
    }
  }, [open, processo, reset]);

  const onSubmit = async (values: ProcessoValues) => {
    if (isEditing && processo) {
      await updateProcesso(processo.id, values);
    } else {
      await createProcesso(values);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar processo" : "Novo processo"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize as informações do processo."
              : "Registe um novo processo para um cliente."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-2 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="clientId">Cliente</Label>
              <Select id="clientId" {...register("clientId")}>
                <option value="">Selecione…</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </Select>
              {errors.clientId && (
                <p className="text-xs font-medium text-destructive">
                  {errors.clientId.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="service">Serviço</Label>
              <Select id="service" {...register("service")}>
                {SERVICOS.map((value) => (
                  <option key={value} value={value}>
                    {SERVICO_LABELS[value]}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location">
              Local de entrega / execução (opcional)
            </Label>
            <Input
              id="location"
              autoComplete="off"
              placeholder="Ex.: Restinga, Lobito"
              {...register("location")}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="status">Estado</Label>
              <Select id="status" {...register("status")}>
                {PROCESSO_STATUS_VALUES.map((value) => (
                  <option key={value} value={value}>
                    {PROCESSO_STATUS_LABELS[value]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="priority">Prioridade</Label>
              <Select id="priority" {...register("priority")}>
                {PRIORITY_VALUES.map((value) => (
                  <option key={value} value={value}>
                    {PRIORITY_LABELS[value]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="value">Valor (Kz)</Label>
              <Input
                id="value"
                type="number"
                step="0.01"
                min="0"
                {...register("value")}
              />
              {errors.value && (
                <p className="text-xs font-medium text-destructive">
                  {errors.value.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="startDate">Abertura do processo</Label>
              <Input id="startDate" type="date" {...register("startDate")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dueDate">Prazo de entrega</Label>
              <Input id="dueDate" type="date" {...register("dueDate")} />
            </div>
          </div>

          {users && (
            <div className="space-y-1.5">
              <Label htmlFor="assigneeId">Responsável pelo processo</Label>
              <Select id="assigneeId" {...register("assigneeId")}>
                <option value="">Sem responsável</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nome} · {PERFIL_LABEL[u.role]}
                  </option>
                ))}
              </Select>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="title">Título (opcional)</Label>
            <Input
              id="title"
              placeholder="Se vazio, é gerado automaticamente. Ex.: Fornecimento mensal — Cliente X"
              {...register("title")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              rows={4}
              placeholder="Qualquer informação útil sobre este processo…"
              {...register("description")}
            />
          </div>

          <Button
            type="submit"
            variant="teal"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEditing ? "Guardar alterações" : "Registar processo"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
