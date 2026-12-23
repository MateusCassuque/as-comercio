import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { RedefinirForm } from "@/components/admin/recuperar-forms";
import { pedidoValido } from "@/lib/recuperar";

export const metadata: Metadata = {
  title: "Nova palavra-passe",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ token?: string }> };

export default async function RedefinirPage({ searchParams }: Props) {
  const { token = "" } = await searchParams;
  const pedido = token ? await pedidoValido(token) : null;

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
          Nova palavra-passe
        </h1>

        {pedido ? (
          <>
            <p className="mb-6 mt-1 text-center text-sm text-slate-500">
              Defina a nova palavra-passe para {pedido.user.email}.
            </p>
            <RedefinirForm token={token} />
          </>
        ) : (
          <div className="mt-4 space-y-4 text-center">
            <p role="alert" className="text-sm text-red-600">
              Link inválido ou expirado.
            </p>
            <Link
              href="/admin/recuperar"
              className="text-sm font-semibold text-navy underline"
            >
              Pedir um novo link
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
