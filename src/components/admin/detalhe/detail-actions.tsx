"use client";

import { useState } from "react";
import type { Client } from "@prisma/client";
import { Pencil } from "lucide-react";

import { Button } from "@/components/admin/ui/button";
import { ClientFormDialog } from "@/components/admin/clientes/client-form-dialog";
import {
  ProcessoFormDialog,
  type ProcessoFormData,
  type ResponsavelOption,
} from "@/components/admin/processos/processo-form-dialog";

export function EditClientButton({ client }: { client: Client }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Pencil className="h-4 w-4" />
        Editar cliente
      </Button>
      <ClientFormDialog open={open} onOpenChange={setOpen} client={client} />
    </>
  );
}

export function EditProcessoButton({
  processo,
  clients,
  users,
}: {
  processo: ProcessoFormData;
  clients: Client[];
  users?: ResponsavelOption[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Pencil className="h-4 w-4" />
        Editar processo
      </Button>
      <ProcessoFormDialog
        open={open}
        onOpenChange={setOpen}
        processo={processo}
        clients={clients}
        users={users}
      />
    </>
  );
}
