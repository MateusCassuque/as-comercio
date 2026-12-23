"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, UserPlus } from "lucide-react";
import { Button } from "@/components/admin/ui/button";
import { Input } from "@/components/admin/ui/input";
import { PERFIL_DESCRICAO, type Perfil } from "@/lib/permissoes";
import { Select } from "@/components/admin/ui/select";

export function CreateUserForm() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [aEnviar, setAEnviar] = useState(false);

  const criar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setErro("");
    setAEnviar(true);

    const dados = Object.fromEntries(new FormData(form));
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });

    setAEnviar(false);
    if (res.ok) {
      form.reset();
      router.refresh();
      return;
    }
    const corpo = await res.json().catch(() => ({}));
    setErro(corpo.erro ?? "Não foi possível criar o utilizador.");
  };

  return (
    <form
      onSubmit={criar}
      className="grid gap-3 rounded-2xl border border-border bg-white p-5 shadow-soft md:grid-cols-2"
    >
      <h2 className="text-lg font-bold md:col-span-2">Adicionar utilizador</h2>
      <Input name="nome" placeholder="Nome" required />
      <Input name="email" type="email" placeholder="E-mail" required />
      <Input
        name="senha"
        type="password"
        placeholder="Senha (mín. 8 caracteres)"
        minLength={8}
        autoComplete="new-password"
        required
      />
      <Select name="role" defaultValue="AGENTE" aria-label="Permissão">
        <option value="AGENTE">{PERFIL_DESCRICAO.AGENTE}</option>
        <option value="VIEWER">{PERFIL_DESCRICAO.VIEWER}</option>
        <option value="ADMIN">{PERFIL_DESCRICAO.ADMIN}</option>
      </Select>
      {erro && (
        <p role="alert" className="text-sm text-red-600 md:col-span-2">
          {erro}
        </p>
      )}
      <Button
        type="submit"
        variant="primary"
        disabled={aEnviar}
        className="md:col-span-2"
      >
        <UserPlus className="h-4 w-4" />
        {aEnviar ? "A criar..." : "Criar utilizador"}
      </Button>
    </form>
  );
}

type RowProps = {
  id: string;
  ativo: boolean;
  role: Perfil;
  euProprio: boolean;
};

export function UserActions({ id, ativo, role, euProprio }: RowProps) {
  const router = useRouter();
  const [aGuardar, iniciar] = useTransition();

  const atualizar = (corpo: Record<string, unknown>) =>
    iniciar(async () => {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      const dados = await res.json().catch(() => ({}));
      alert(dados.erro ?? "Não foi possível guardar.");
    });

  const novaSenha = () => {
    const senha = prompt("Nova senha (mínimo 8 caracteres):");
    if (senha) atualizar({ senha });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={role}
        disabled={aGuardar || euProprio}
        onChange={(e) => atualizar({ role: e.target.value })}
        aria-label="Permissão"
        className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
      >
        <option value="AGENTE">Agente</option>
        <option value="VIEWER">Consulta</option>
        <option value="ADMIN">Administrador</option>
      </select>

      <button
        onClick={() => atualizar({ ativo: !ativo })}
        disabled={aGuardar || euProprio}
        className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold hover:bg-mist disabled:opacity-40"
      >
        {ativo ? "Desativar" : "Reativar"}
      </button>

      <button
        onClick={novaSenha}
        disabled={aGuardar}
        aria-label="Redefinir senha"
        className="rounded-lg p-2 text-slate-400 hover:bg-mist hover:text-navy"
      >
        <KeyRound className="h-4 w-4" />
      </button>
    </div>
  );
}
