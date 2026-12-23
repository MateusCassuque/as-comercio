import type { Metadata } from "next";
import Image from "next/image";
import { PedirRecuperacaoForm } from "@/components/admin/recuperar-forms";

export const metadata: Metadata = {
  title: "Recuperar palavra-passe",
  robots: { index: false, follow: false },
};

export default function RecuperarPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-navy p-5">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
        <Image
          src="/logo.png"
          alt="AS"
          width={472}
          height={292}
          className="mx-auto h-16 w-auto rounded-xl bg-white px-3 py-2"
        />
        <h1 className="mt-5 text-center text-xl font-bold">
          Recuperar palavra-passe
        </h1>
        <p className="mb-6 mt-1 text-center text-sm text-slate-500">
          Indique o e-mail da conta e enviamos um link.
        </p>
        <PedirRecuperacaoForm />
      </div>
    </main>
  );
}
