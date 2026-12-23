"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

// Página pública: pedir o link de recuperação.
export function PedirRecuperacaoForm() {
  const [erro, setErro] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [aEnviar, setAEnviar] = useState(false);

  const pedir = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    setErro("");
    setAEnviar(true);

    const res = await fetch("/api/admin/recuperar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    setAEnviar(false);
    if (res.ok) {
      setEnviado(true);
      return;
    }
    const corpo = await res.json().catch(() => ({}));
    setErro(corpo.erro ?? "Não foi possível enviar o pedido.");
  };

  if (enviado) {
    return (
      <div className="space-y-4 text-center">
        <p role="status" className="text-sm text-slate-600">
          Se existir uma conta com esse e-mail, enviámos um link para definir
          uma nova palavra-passe. Verifique também o spam.
        </p>
        <Link
          href="/admin/login"
          className="text-sm font-semibold text-navy underline"
        >
          Voltar a entrar
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={pedir} className="space-y-4">
      <Input
        name="email"
        type="email"
        placeholder="E-mail da conta"
        autoComplete="username"
        required
      />
      {erro && (
        <p role="alert" className="text-sm text-red-600">
          {erro}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={aEnviar}>
        <Mail className="h-4 w-4" />
        {aEnviar ? "A enviar..." : "Enviar link"}
      </Button>
      <p className="text-center">
        <Link
          href="/admin/login"
          className="text-sm text-slate-500 hover:text-navy"
        >
          Voltar a entrar
        </Link>
      </p>
    </form>
  );
}

// Página pública: definir a nova palavra-passe com o token do e-mail.
export function RedefinirForm({ token }: { token: string }) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [aEnviar, setAEnviar] = useState(false);

  const redefinir = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const senha = String(dados.get("senha") ?? "");

    if (senha !== String(dados.get("confirmar") ?? "")) {
      setErro("As palavras-passe não coincidem.");
      return;
    }

    setErro("");
    setAEnviar(true);
    const res = await fetch("/api/admin/recuperar/redefinir", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, senha }),
    });

    if (res.ok) {
      router.replace("/admin/login?redefinida=1");
      return;
    }
    const corpo = await res.json().catch(() => ({}));
    setErro(corpo.erro ?? "Não foi possível redefinir.");
    setAEnviar(false);
  };

  return (
    <form onSubmit={redefinir} className="space-y-4">
      <Input
        name="senha"
        type="password"
        placeholder="Nova palavra-passe (mín. 8 caracteres)"
        minLength={8}
        autoComplete="new-password"
        required
      />
      <Input
        name="confirmar"
        type="password"
        placeholder="Repetir nova palavra-passe"
        minLength={8}
        autoComplete="new-password"
        required
      />
      {erro && (
        <p role="alert" className="text-sm text-red-600">
          {erro}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={aEnviar}>
        <KeyRound className="h-4 w-4" />
        {aEnviar ? "A guardar..." : "Guardar palavra-passe"}
      </Button>
    </form>
  );
}
