import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/admin/ui/badge";
import { CreateUserForm, UserActions } from "@/components/admin/user-forms";
import { requireAdmin } from "@/lib/auth";
import { PERFIL_LABEL } from "@/lib/permissoes";
import { db } from "@/lib/db";
import { fmtDataHora } from "@/lib/datas";

export default async function UtilizadoresPage() {
  const eu = await requireAdmin();
  const users = await db.user.findMany({
    orderBy: { criadoEm: "asc" },
    include: { _count: { select: { processosAtribuidos: true } } },
  });

  return (
    <div className="space-y-6 p-5 sm:p-6 lg:p-10">
      <PageHeader
        title="Utilizadores"
        description="Quem pode entrar no painel. Agentes registam clientes e processos e tratam os que lhes forem atribuídos; Consulta só vê leads e os processos atribuídos."
      />

      <CreateUserForm />

      <div className="overflow-x-auto rounded-2xl border border-border bg-white shadow-soft">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border bg-muted/60 text-xs font-semibold text-muted-foreground">
            <tr>
              <th className="p-4">Nome</th>
              <th className="p-4">E-mail</th>
              <th className="p-4">Perfil</th>
              <th className="p-4">Processos</th>
              <th className="p-4">Estado</th>
              <th className="p-4">Criado em</th>
              <th className="p-4">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-4 font-semibold">
                  {u.nome}
                  {u.id === eu.id && (
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      (você)
                    </span>
                  )}
                </td>
                <td className="p-4 text-slate-600">{u.email}</td>
                <td className="p-4 text-slate-600">{PERFIL_LABEL[u.role]}</td>
                <td className="p-4 text-slate-600">
                  {u._count.processosAtribuidos}
                </td>
                <td className="p-4">
                  <Badge variant={u.ativo ? "success" : "outline"}>
                    {u.ativo ? "Ativo" : "Desativado"}
                  </Badge>
                </td>
                <td className="whitespace-nowrap p-4 text-slate-500">
                  {fmtDataHora(u.criadoEm)}
                </td>
                <td className="p-4">
                  <UserActions
                    id={u.id}
                    ativo={u.ativo}
                    role={u.role}
                    euProprio={u.id === eu.id}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
