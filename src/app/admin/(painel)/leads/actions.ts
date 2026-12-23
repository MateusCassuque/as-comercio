"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/lib/db";
import {
  requireAdmin,
  requireEscrita,
  requireStaff,
} from "@/lib/require-admin";

const statusSchema = z.enum(["NOVO", "EM_CONTACTO", "CONVERTIDO", "PERDIDO"]);

function refresh() {
  revalidatePath("/admin");
  revalidatePath("/admin/leads");
}

// Tratar leads (estado e notas) está ao alcance de toda a equipa.
export async function updateLeadStatus(id: string, status: string) {
  await requireStaff();
  const parsed = statusSchema.parse(status);

  await db.contacto.update({ where: { id }, data: { status: parsed } });
  refresh();
}

export async function saveLeadNotes(id: string, notas: string) {
  await requireStaff();
  const limpa = z.string().max(2000).parse(notas).trim();

  await db.contacto.update({
    where: { id },
    data: { notas: limpa.length ? limpa : null },
  });
  refresh();
}

export async function deleteLead(id: string) {
  await requireAdmin();
  await db.contacto.delete({ where: { id } });
  refresh();
}

const soDigitos = (v: string) => v.replace(/\D/g, "");

/**
 * Transforma uma lead em cliente (CRM). Se já existir um cliente com o mesmo
 * telefone, reutiliza-o em vez de criar um duplicado. A lead fica ligada ao
 * cliente e passa a "Convertido".
 */
export async function convertLeadToClient(id: string) {
  const user = await requireEscrita();

  const lead = await db.contacto.findUniqueOrThrow({ where: { id } });
  const digitos = lead.telefone ? soDigitos(lead.telefone) : "";
  const fim = digitos.slice(-9);

  const existente = lead.clienteId
    ? await db.client.findUnique({ where: { id: lead.clienteId } })
    : fim.length === 9
      ? await db.client.findFirst({ where: { phone: { contains: fim } } })
      : null;

  const client =
    existente ??
    (await db.client.create({
      data: {
        name: lead.nome,
        createdById: user.id,
        email: lead.email,
        phone: lead.telefone,
        notes: [
          "Origem: formulário do site.",
          lead.destino ? `Interesse: ${lead.destino}` : "",
          lead.mensagem,
        ]
          .filter(Boolean)
          .join("\n")
          .slice(0, 1000),
      },
    }));

  await db.contacto.update({
    where: { id },
    data: { status: "CONVERTIDO", clienteId: client.id },
  });

  refresh();
  revalidatePath("/admin/clientes");

  return { clientId: client.id, created: !existente };
}
