"use server";

import { revalidatePath } from "next/cache";

import { db as prisma } from "@/lib/db";
import { requireAdmin, requireEscrita } from "@/lib/require-admin";
import { clientSchema, type ClientValues } from "@/lib/validations/client";

function clean(value?: string) {
  return value && value.length > 0 ? value : null;
}

export async function createClient(values: ClientValues) {
  const user = await requireEscrita();
  const parsed = clientSchema.parse(values);

  await prisma.client.create({
    data: {
      createdById: user.id,
      name: parsed.name,
      company: clean(parsed.company),
      email: clean(parsed.email),
      phone: clean(parsed.phone),
      taxId: clean(parsed.taxId),
      address: clean(parsed.address),
      notes: clean(parsed.notes),
    },
  });

  revalidatePath("/admin/clientes");
  revalidatePath("/admin/clientes/[id]", "page");
  revalidatePath("/admin/processos/[id]", "page");
}

export async function updateClient(id: string, values: ClientValues) {
  await requireEscrita();
  const parsed = clientSchema.parse(values);

  await prisma.client.update({
    where: { id },
    data: {
      name: parsed.name,
      company: clean(parsed.company),
      email: clean(parsed.email),
      phone: clean(parsed.phone),
      taxId: clean(parsed.taxId),
      address: clean(parsed.address),
      notes: clean(parsed.notes),
    },
  });

  revalidatePath("/admin/clientes");
  revalidatePath("/admin/clientes/[id]", "page");
  revalidatePath("/admin/processos/[id]", "page");
}

export async function deleteClient(id: string) {
  await requireAdmin();
  await prisma.client.delete({ where: { id } });
  revalidatePath("/admin/clientes");
  revalidatePath("/admin/clientes/[id]", "page");
  revalidatePath("/admin/processos/[id]", "page");
}
