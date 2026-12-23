"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";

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
  invoiceSchema,
  type InvoiceValues,
  INVOICE_STATUS_VALUES,
} from "@/lib/validations/invoice";
import { INVOICE_STATUS_LABELS } from "@/lib/invoice-labels";
import { computeBalance } from "@/lib/invoice-balance";
import { formatCurrency } from "@/lib/utils";
import {
  createInvoice,
  updateInvoice,
} from "@/app/admin/(painel)/faturas/actions";

export interface InvoiceFormData {
  id: string;
  number: string;
  processoId: string;
  amount: number;
  status: InvoiceValues["status"];
  issueDate: Date;
  dueDate: Date;
  paymentMethod: string | null;
  notes: string | null;
  fechaProcesso: boolean;
  createdAt: Date;
}

export interface ProcessoOption {
  id: string;
  title: string;
  value: number;
  client: { name: string };
  /** Faturas não canceladas do processo — servem para calcular o que já foi faturado. */
  invoices: { id: string; amount: number; createdAt: string }[];
}

interface InvoiceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice?: InvoiceFormData | null;
  processos: ProcessoOption[];
}

const EMPTY_VALUES: InvoiceValues = {
  processoId: "",
  amount: 0,
  status: "PENDENTE",
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: "",
  paymentMethod: "",
  notes: "",
  fechaProcesso: false,
};

function toDateInputValue(date: Date) {
  return new Date(date).toISOString().slice(0, 10);
}

export function InvoiceFormDialog({
  open,
  onOpenChange,
  invoice,
  processos,
}: InvoiceFormDialogProps) {
  const isEditing = Boolean(invoice);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<InvoiceValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: EMPTY_VALUES,
  });

  const selectedProcessoId = watch("processoId");
  const watchedAmount = Number(watch("amount")) || 0;
  const settles = Boolean(watch("fechaProcesso"));

  const processo = processos.find((p) => p.id === selectedProcessoId);

  // Faturas anteriores do processo: todas, ou — ao editar — só as criadas antes desta.
  const previous = useMemo(() => {
    if (!processo) return { sum: 0, count: 0 };
    const list = processo.invoices.filter((inv) => {
      if (invoice && inv.id === invoice.id) return false;
      if (invoice) return new Date(inv.createdAt) < new Date(invoice.createdAt);
      return true;
    });
    return {
      sum: list.reduce((acc, inv) => acc + inv.amount, 0),
      count: list.length,
    };
  }, [processo, invoice]);

  const balance = processo
    ? computeBalance({
        total: processo.value,
        previouslyInvoiced: previous.sum,
        amount: watchedAmount,
        settles,
      })
    : null;

  useEffect(() => {
    if (open) {
      reset(
        invoice
          ? {
              processoId: invoice.processoId,
              amount: invoice.amount,
              status: invoice.status,
              issueDate: toDateInputValue(invoice.issueDate),
              dueDate: toDateInputValue(invoice.dueDate),
              paymentMethod: invoice.paymentMethod ?? "",
              notes: invoice.notes ?? "",
              fechaProcesso: invoice.fechaProcesso,
            }
          : EMPTY_VALUES,
      );
    }
  }, [open, invoice, reset]);

  // Conveniência: ao escolher o processo numa fatura nova, sugere o valor do processo.
  const handleProcessoChange = (processoId: string) => {
    setValue("processoId", processoId);
    setValue("fechaProcesso", false);
    if (!isEditing) {
      // Sugere o que ainda falta faturar (ou o total, se for a primeira fatura).
      const chosen = processos.find((p) => p.id === processoId);
      if (chosen) {
        const invoiced = chosen.invoices.reduce(
          (acc, inv) => acc + inv.amount,
          0,
        );
        const left = Math.max(chosen.value - invoiced, 0);
        setValue("amount", left > 0 ? left : chosen.value);
      }
    }
  };

  const onSubmit = async (values: InvoiceValues) => {
    if (isEditing && invoice) {
      await updateInvoice(invoice.id, values);
    } else {
      await createInvoice(values);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? `Editar fatura ${invoice?.number}` : "Nova fatura"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize os dados da fatura."
              : "O número da fatura é gerado automaticamente."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-2 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="processoId">Processo</Label>
            <Select
              id="processoId"
              value={selectedProcessoId}
              onChange={(event) => handleProcessoChange(event.target.value)}
            >
              <option value="">Selecione…</option>
              {processos.map((processo) => (
                <option key={processo.id} value={processo.id}>
                  {processo.title} — {processo.client.name}
                </option>
              ))}
            </Select>
            {errors.processoId && (
              <p className="text-xs font-medium text-destructive">
                {errors.processoId.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="amount">Valor (Kz)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                {...register("amount")}
              />
              {errors.amount && (
                <p className="text-xs font-medium text-destructive">
                  {errors.amount.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="status">Estado</Label>
              <Select id="status" {...register("status")}>
                {INVOICE_STATUS_VALUES.map((value) => (
                  <option key={value} value={value}>
                    {INVOICE_STATUS_LABELS[value]}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {processo && balance && (
            <div className="space-y-3 rounded-xl border border-border bg-navy-50/60 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-navy-700">
                  {previous.count + 1}.ª fatura deste processo
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {balance.remainingBefore > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setValue("amount", balance.remainingBefore, {
                          shouldValidate: true,
                        })
                      }
                      className="rounded-full border border-primary-200 bg-white px-2.5 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-50"
                    >
                      Cobrar o restante (
                      {formatCurrency(balance.remainingBefore)})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setValue("amount", processo.value / 2, {
                        shouldValidate: true,
                      })
                    }
                    className="rounded-full border border-border bg-white px-2.5 py-1 text-xs font-semibold text-navy-600 hover:bg-navy-50"
                  >
                    50%
                  </button>
                </div>
              </div>

              <dl className="space-y-1.5">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Total do processo</dt>
                  <dd className="font-medium text-navy-700">
                    {formatCurrency(balance.total)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Já faturado antes</dt>
                  <dd className="font-medium text-navy-700">
                    {formatCurrency(balance.previouslyInvoiced)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">
                    Valor a cobrar nesta fatura
                  </dt>
                  <dd className="font-medium text-navy-700">
                    {formatCurrency(balance.amount)}
                  </dd>
                </div>
              </dl>

              <div
                className={
                  balance.excess > 0
                    ? "flex items-center justify-between gap-3 rounded-lg bg-red-50 px-3 py-2.5 text-red-700"
                    : balance.remaining > 0
                      ? "flex items-center justify-between gap-3 rounded-lg bg-accent-50 px-3 py-2.5 text-accent-700"
                      : "flex items-center justify-between gap-3 rounded-lg bg-emerald-50 px-3 py-2.5 text-emerald-700"
                }
              >
                <span className="flex items-center gap-2 font-semibold">
                  {balance.excess > 0 ? (
                    <TriangleAlert className="h-4 w-4" />
                  ) : balance.remaining > 0 ? null : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  {balance.excess > 0
                    ? "Ultrapassa o total do processo"
                    : balance.remaining > 0
                      ? "Valor em falta"
                      : "Nada em falta"}
                </span>
                <span className="font-display text-base font-bold">
                  {balance.excess > 0
                    ? `+ ${formatCurrency(balance.excess)}`
                    : formatCurrency(balance.remaining)}
                </span>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-navy-600">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-border accent-[#1668cf]"
                  {...register("fechaProcesso")}
                />
                <span>
                  <strong className="text-navy-700">
                    Esta fatura fecha o processo
                  </strong>{" "}
                  — não falta cobrar mais nada (por exemplo, a última parcela ou
                  um acordo com desconto).
                </span>
              </label>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="issueDate">Emissão</Label>
              <Input id="issueDate" type="date" {...register("issueDate")} />
              {errors.issueDate && (
                <p className="text-xs font-medium text-destructive">
                  {errors.issueDate.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dueDate">Vencimento</Label>
              <Input id="dueDate" type="date" {...register("dueDate")} />
              {errors.dueDate && (
                <p className="text-xs font-medium text-destructive">
                  {errors.dueDate.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="paymentMethod">Forma de pagamento</Label>
            <Input
              id="paymentMethod"
              placeholder="Transferência, TPA, numerário…"
              {...register("paymentMethod")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Observações</Label>
            <Textarea id="notes" {...register("notes")} />
          </div>

          <Button
            type="submit"
            variant="teal"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEditing ? "Guardar alterações" : "Registar fatura"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
