import { exigir } from "@/lib/api";
import { db } from "@/lib/db";
import { fmtDataHora, resolverPeriodo, whereData } from "@/lib/datas";
import { statusLabel, todosStatus } from "@/lib/leads";

const celula = (v: string) => `"${v.replace(/"/g, '""')}"`;

// CSV das leads, com os mesmos filtros da página de leads.
export async function GET(req: Request) {
  const { user, resposta } = await exigir();
  if (!user) return resposta;

  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const periodo = resolverPeriodo(sp);
  const status = todosStatus.find((s) => s === (sp.estado ?? sp.status));

  const leads = await db.contacto.findMany({
    where: { ...whereData(periodo), ...(status && { status }) },
    orderBy: { criadoEm: "desc" },
    take: 5000,
  });

  const linhas = [
    ["Data", "Nome", "Telefone", "Interesse", "Mensagem", "Estado", "Notas"],
    ...leads.map((l) => [
      fmtDataHora(l.criadoEm),
      l.nome,
      l.telefone ?? "",
      l.destino ?? "",
      l.mensagem,
      statusLabel[l.status],
      l.notas ?? "",
    ]),
  ];

  // BOM para o Excel abrir os acentos corretamente.
  const csv = "﻿" + linhas.map((l) => l.map(celula).join(";")).join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="leads.csv"',
    },
  });
}
