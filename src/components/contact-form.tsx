"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { schema, type ContactoInput as V } from "@/lib/schema";
import { grupos } from "@/lib/opcoes";
import { site } from "@/lib/site";
import { waLink } from "@/lib/leads";

const Erro = ({ m }: { m?: string }) =>
  m ? <p className="mt-1 text-xs text-red-600">{m}</p> : null;

export function ContactForm({
  defaultInteresse,
}: {
  defaultInteresse?: string;
}) {
  const valido = grupos.some((g) => g.itens.includes(defaultInteresse ?? ""));
  const [estado, setEstado] = useState<"idle" | "ok" | "erro">("idle");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<V>({
    resolver: zodResolver(schema),
    defaultValues: { destino: valido ? defaultInteresse : "" },
  });

  const enviar = async (dados: V) => {
    setEstado("idle");
    try {
      const r = await fetch("/api/contacto", {
        method: "POST",
        body: JSON.stringify(dados),
        headers: { "Content-Type": "application/json" },
      });
      if (!r.ok) throw new Error("falhou");
      reset();
      setEstado("ok");
    } catch {
      setEstado("erro");
    }
  };

  if (estado === "ok") {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-card ring-1 ring-slate-100">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
        <h2 className="mt-3 text-xl font-bold">Pedido enviado!</h2>
        <p className="mt-1 text-slate-600">
          Um consultor vai contactá-lo em breve.
        </p>
        {site.whatsapp && (
          <Button asChild variant="solid" className="mt-5">
            <a
              href={waLink(site.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="h-4 w-4" />
              Falar já no WhatsApp
            </a>
          </Button>
        )}
        <button
          onClick={() => setEstado("idle")}
          className="mt-4 block w-full text-sm font-semibold text-royal hover:underline"
        >
          Enviar outro pedido
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(enviar)}
      className="relative space-y-4 overflow-hidden rounded-3xl bg-white p-7 shadow-card ring-1 ring-slate-100"
      noValidate
    >
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-ember via-ember-light to-royal" />
      <h2 className="pt-1 text-xl font-bold">Peça o seu atendimento</h2>
      <p className="-mt-2 text-sm text-slate-500">
        Deixe o nome e o telefone. Nós ligamos.
      </p>

      <div>
        <Input
          placeholder="O seu nome"
          autoComplete="name"
          {...register("nome")}
        />
        <Erro m={errors.nome?.message} />
      </div>
      <div>
        <Input
          type="tel"
          inputMode="tel"
          placeholder="Telefone / WhatsApp"
          autoComplete="tel"
          {...register("telefone")}
        />
        <Erro m={errors.telefone?.message} />
      </div>
      <Select aria-label="O que procura?" {...register("destino")}>
        <option value="">O que procura? (opcional)</option>
        {grupos.map((g) => (
          <optgroup key={g.label} label={g.label}>
            {g.itens.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </optgroup>
        ))}
      </Select>
      <Textarea
        placeholder="Como podemos ajudar? (opcional)"
        {...register("mensagem")}
      />

      {estado === "erro" && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          Não foi possível enviar o pedido. Tente novamente dentro de instantes.
        </p>
      )}

      <Button
        type="submit"
        variant="solid"
        className="w-full"
        disabled={isSubmitting}
      >
        <Send className="h-4 w-4" />
        {isSubmitting ? "A enviar..." : "Enviar pedido"}
      </Button>
    </form>
  );
}
