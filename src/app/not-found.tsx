import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-navy-deep px-5 py-24 text-center text-white">
      <div className="stars absolute inset-0" />
      <div className="absolute -right-20 top-0 h-80 w-80 rounded-full bg-ember/25 blur-3xl" />
      <div className="relative">
        <Compass className="mx-auto h-14 w-14 animate-float text-ember" />
        <p className="mt-4 font-display text-8xl font-extrabold text-gradient">
          404
        </p>
        <h1 className="mt-2 text-2xl font-bold">Esta página não existe</h1>
        <p className="mx-auto mt-2 max-w-md text-white/75">
          A página que procura mudou de lugar ou nunca existiu. Vamos
          reencaminhá-lo para o caminho certo.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">Voltar ao início</Link>
        </Button>
      </div>
    </main>
  );
}
