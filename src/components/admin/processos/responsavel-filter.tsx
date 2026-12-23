"use client";

import { useRouter } from "next/navigation";

import type { ResponsavelOption } from "@/components/admin/processos/processo-form-dialog";

interface ResponsavelFilterProps {
  users: ResponsavelOption[];
  resp: string;
  params: { q: string; estado: string };
}

/** Filtro por responsável (administrador): "", "sem" ou o id de um utilizador. */
export function ResponsavelFilter({
  users,
  resp,
  params,
}: ResponsavelFilterProps) {
  const router = useRouter();

  const mudar = (valor: string) => {
    const q = new URLSearchParams();
    if (params.q) q.set("q", params.q);
    if (params.estado) q.set("estado", params.estado);
    if (valor) q.set("resp", valor);
    const texto = q.toString();
    router.push(texto ? `/admin/processos?${texto}` : "/admin/processos");
  };

  return (
    <select
      value={resp}
      onChange={(e) => mudar(e.target.value)}
      aria-label="Filtrar por responsável"
      className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm text-navy-700 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 sm:w-auto"
    >
      <option value="">Todos os responsáveis</option>
      <option value="sem">Sem responsável</option>
      {users.map((u) => (
        <option key={u.id} value={u.id}>
          {u.nome}
        </option>
      ))}
    </select>
  );
}
