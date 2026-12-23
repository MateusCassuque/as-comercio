"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

export function LoginForm() {
  const router = useRouter();
  const redefinida = useSearchParams().get("redefinida") === "1";
  const [erro, setErro] = useState("");
  const [aEnviar, setAEnviar] = useState(false);

  const entrar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErro("");
    setAEnviar(true);

    const dados = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: dados.get("email"),
        senha: dados.get("senha"),
      }),
    });

    if (res.ok) {
      router.replace("/admin");
      router.refresh();
      return;
    }

    const corpo = await res.json().catch(() => ({}));
    setErro(corpo.erro ?? "Não foi possível entrar.");
    setAEnviar(false);
  };

  return (
    <form onSubmit={entrar} className="space-y-4">
      {redefinida && (
        <p
          role="status"
          className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700"
        >
          Palavra-passe redefinida. Já pode entrar.
        </p>
      )}
      <Input
        name="email"
        type="email"
        placeholder="E-mail"
        autoComplete="username"
        required
      />
      <Input
        name="senha"
        type="password"
        placeholder="Senha"
        autoComplete="current-password"
        required
      />
      {erro && (
        <p role="alert" className="text-sm text-red-600">
          {erro}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={aEnviar}>
        <LogIn className="h-4 w-4" />
        {aEnviar ? "A entrar..." : "Entrar"}
      </Button>
      <p className="text-center">
        <Link
          href="/admin/recuperar"
          className="text-sm text-slate-500 hover:text-navy"
        >
          Esqueceu-se da palavra-passe?
        </Link>
      </p>
    </form>
  );
}
