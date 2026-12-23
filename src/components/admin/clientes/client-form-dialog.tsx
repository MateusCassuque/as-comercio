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
import { clientSchema, type ClientValues } from "@/lib/validations/client";
import {
  createClient,
  updateClient,
} from "@/app/admin/(painel)/clientes/actions";

interface ClientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client?: Client | null;
}

const EMPTY_VALUES: ClientValues = {
  name: "",
  company: "",
  phone: "",
  email: "",
  taxId: "",
  address: "",
  notes: "",
};

export function ClientFormDialog({
  open,
  onOpenChange,
  client,
}: ClientFormDialogProps) {
  const isEditing = Boolean(client);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClientValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: EMPTY_VALUES,
  });

  useEffect(() => {
    if (open) {
      reset(
        client
          ? {
              name: client.name,
              company: client.company ?? "",
              phone: client.phone ?? "",
              email: client.email ?? "",
              taxId: client.taxId ?? "",
              address: client.address ?? "",
              notes: client.notes ?? "",
            }
          : EMPTY_VALUES,
      );
    }
  }, [open, client, reset]);

  const onSubmit = async (values: ClientValues) => {
    if (isEditing && client) {
      await updateClient(client.id, values);
    } else {
      await createClient(values);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar cliente" : "Novo cliente"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize os dados do cliente."
              : "Registe um novo cliente para o ligar a processos e faturas."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-2 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nome do cliente</Label>
            <Input id="name" autoComplete="off" {...register("name")} />
            {errors.name && (
              <p className="text-xs font-medium text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="company">Empresa (opcional)</Label>
              <Input id="company" autoComplete="off" {...register("company")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Contacto (telefone / WhatsApp)</Label>
              <Input id="phone" {...register("phone")} />
              {errors.phone && (
                <p className="text-xs font-medium text-destructive">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail (opcional)</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && (
                <p className="text-xs font-medium text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="taxId">NIF / nº do BI (opcional)</Label>
              <Input id="taxId" {...register("taxId")} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="address">Morada (opcional)</Label>
            <Input id="address" autoComplete="off" {...register("address")} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Descrição</Label>
            <Textarea
              id="notes"
              rows={3}
              placeholder="Ex.: preferências, forma de pagamento habitual, observações…"
              {...register("notes")}
            />
          </div>

          <Button
            type="submit"
            variant="teal"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEditing ? "Guardar alterações" : "Registar cliente"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
