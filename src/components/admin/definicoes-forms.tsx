"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Mail, Save } from "lucide-react";
import { Button } from "@/components/admin/ui/button";
import { Input } from "@/components/admin/ui/input";

type Estado = { tipo: "ok" | "erro"; texto: string } | null;

async function enviar(url: string, metodo: string, corpo: unknown) {
  const res = await fetch(url, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
  const dados = await res.json().catch(() => ({}));
  return { ok: res.ok, erro: (dados.erro as string | undefined) ?? "" };
}

function Mensagem({ estado }: { estado: Estado }) {
  if (!estado) return null;
  return (
    <p
      role={estado.tipo === "erro" ? "alert" : "status"}
      className={
        estado.tipo === "erro"
          ? "text-sm text-red-600"
          : "text-sm text-emerald-700"
      }
    >
      {estado.texto}
    </p>
  );
}

export function NomeForm({ nome }: { nome: string }) {
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>(null);
  const [aEnviar, setAEnviar] = useState(false);

  const guardar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const valor = String(new FormData(e.currentTarget).get("nome") ?? "");
    setEstado(null);
    setAEnviar(true);

    const r = await enviar("/api/admin/conta", "PATCH", { nome: valor });

    setAEnviar(false);
    if (r.ok) {
      setEstado({ tipo: "ok", texto: "Nome atualizado." });
      router.refresh();
      return;
    }
    setEstado({ tipo: "erro", texto: r.erro || "Não foi possível guardar." });
  };

  return (
    <form onSubmit={guardar} className="space-y-3">
      <label className="block text-sm font-semibold" htmlFor="nome">
        Nome
      </label>
      <Input
        id="nome"
        name="nome"
        defaultValue={nome}
        minLength={2}
        maxLength={80}
        required
      />
      <Mensagem estado={estado} />
      <Button type="submit" variant="primary" disabled={aEnviar}>
        <Save className="h-4 w-4" />
        {aEnviar ? "A guardar..." : "Guardar nome"}
      </Button>
    </form>
  );
}

export function SenhaForm() {
  const [estado, setEstado] = useState<Estado>(null);
  const [aEnviar, setAEnviar] = useState(false);

  const alterar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const dados = new FormData(form);
    const nova = String(dados.get("nova") ?? "");

    if (nova !== String(dados.get("confirmar") ?? "")) {
      setEstado({ tipo: "erro", texto: "As palavras-passe não coincidem." });
      return;
    }

    setEstado(null);
    setAEnviar(true);
    const r = await enviar("/api/admin/conta/senha", "POST", {
      atual: dados.get("atual"),
      nova,
    });
    setAEnviar(false);

    if (r.ok) {
      form.reset();
      setEstado({ tipo: "ok", texto: "Palavra-passe alterada." });
      return;
    }
    setEstado({ tipo: "erro", texto: r.erro || "Não foi possível alterar." });
  };

  return (
    <form onSubmit={alterar} className="space-y-3">
      <Input
        name="atual"
        type="password"
        placeholder="Palavra-passe atual"
        autoComplete="current-password"
        required
      />
      <Input
        name="nova"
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
      <Mensagem estado={estado} />
      <Button type="submit" variant="primary" disabled={aEnviar}>
        <KeyRound className="h-4 w-4" />
        {aEnviar ? "A alterar..." : "Alterar palavra-passe"}
      </Button>
    </form>
  );
}

// Recuperação: envia para o e-mail da conta um link para definir nova palavra-passe.
export function RecuperarPorEmail({ email }: { email: string }) {
  const [estado, setEstado] = useState<Estado>(null);
  const [aEnviar, setAEnviar] = useState(false);

  const pedir = async () => {
    setEstado(null);
    setAEnviar(true);
    const r = await enviar("/api/admin/recuperar", "POST", { email });
    setAEnviar(false);

    setEstado(
      r.ok
        ? {
            tipo: "ok",
            texto: `Enviámos um link para ${email}. Válido durante 1 hora.`,
          }
        : { tipo: "erro", texto: r.erro || "Não foi possível enviar o link." },
    );
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">
        Esqueceu-se da palavra-passe atual? Enviamos um link para{" "}
        <strong className="text-ink">{email}</strong> para definir uma nova.
      </p>
      <Mensagem estado={estado} />
      <Button
        type="button"
        variant="primary"
        onClick={pedir}
        disabled={aEnviar}
      >
        <Mail className="h-4 w-4" />
        {aEnviar ? "A enviar..." : "Enviar link de recuperação"}
      </Button>
    </div>
  );
}
