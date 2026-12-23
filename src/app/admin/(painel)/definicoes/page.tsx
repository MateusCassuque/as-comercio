import { PageHeader } from "@/components/admin/page-header";
import {
  NomeForm,
  RecuperarPorEmail,
  SenhaForm,
} from "@/components/admin/definicoes-forms";
import { PERFIL_LABEL } from "@/lib/permissoes";
import { requireUser } from "@/lib/auth";

export default async function DefinicoesPage() {
  const user = await requireUser();

  return (
    <div className="max-w-2xl space-y-6 p-5 sm:p-6 lg:p-10">
      <PageHeader
        title="Definições"
        description={`${user.email} · ${PERFIL_LABEL[user.role]}`}
      />

      <section className="space-y-4 rounded-2xl border border-border bg-white p-5 shadow-soft">
        <h2 className="text-lg font-bold">Perfil</h2>
        <NomeForm nome={user.nome} />
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-white p-5 shadow-soft">
        <h2 className="text-lg font-bold">Alterar palavra-passe</h2>
        <SenhaForm />
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-white p-5 shadow-soft">
        <h2 className="text-lg font-bold">Recuperar palavra-passe</h2>
        <RecuperarPorEmail email={user.email} />
      </section>
    </div>
  );
}
