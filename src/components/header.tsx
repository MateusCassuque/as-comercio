"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, UserRound, X } from "lucide-react";
import { nav, servicos } from "@/lib/data";
import { useUI } from "@/store/ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Header() {
  const path = usePathname();
  const { menu, toggle, close } = useUI();
  const [sub, setSub] = useState(false);
  const [rolou, setRolou] = useState(false);

  useEffect(() => {
    const onScroll = () => setRolou(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b text-white backdrop-blur-xl transition-all duration-300",
        rolou
          ? "border-white/10 bg-navy-deep/90 shadow-lg shadow-black/20"
          : "border-transparent bg-navy-deep/60",
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between px-5 transition-all duration-300",
          rolou ? "h-16" : "h-20",
        )}
      >
        <Link
          href="/"
          onClick={close}
          className="flex items-center gap-3"
          aria-label="AS – página inicial"
        >
          <Image
            src="/logo-branco.png"
            alt="AS"
            width={472}
            height={292}
            priority
            className={cn(
              "w-auto transition-all duration-300",
              rolou ? "h-8" : "h-11",
            )}
          />
          <span className="hidden border-l border-white/25 pl-3 leading-tight sm:block">
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-white/85">
              Comércio Geral e
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-white/60">
              Prestação de Serviços
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {nav.map(([n, h]) => {
            const cls = cn(
              "relative inline-flex items-center gap-1 py-1 text-sm font-semibold transition-colors after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-ember after:transition-transform hover:text-ember-light hover:after:scale-x-100",
              active(h) && "text-ember after:scale-x-100",
            );

            if (n !== "Serviços") {
              return (
                <Link key={h} href={h} className={cls}>
                  {n}
                </Link>
              );
            }

            return (
              <div key={h} className="group relative">
                <Link href={h} className={cls}>
                  {n}
                  <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
                </Link>
                <div className="invisible absolute left-1/2 top-full w-[36rem] -translate-x-1/2 pt-5 opacity-0 transition duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <div className="grid grid-cols-2 gap-1 rounded-2xl bg-white p-3 text-ink shadow-2xl ring-1 ring-slate-100">
                    {servicos.map((s) => (
                      <Link
                        key={s.slug}
                        href={`/servicos/${s.slug}`}
                        className="flex items-start gap-3 rounded-xl p-3 hover:bg-mist"
                      >
                        <span className="rounded-lg bg-mist p-2 text-royal">
                          <s.icon className="h-5 w-5" />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold">
                            {s.nome}
                          </span>
                          <span className="block text-xs text-slate-500">
                            {s.txt}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        <Button asChild variant="solid" className="hidden lg:inline-flex">
          <Link href="/contactos">
            <UserRound className="h-4 w-4" />
            Solicitar atendimento
          </Link>
        </Button>

        <button
          aria-label="Menu"
          aria-expanded={menu}
          className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
          onClick={toggle}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>

      <AnimatePresence>
        {menu && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="max-h-[80vh] overflow-y-auto border-t border-white/10 bg-navy-deep lg:hidden"
          >
            <div className="flex flex-col gap-1 p-5">
              {nav.map(([n, h]) =>
                n !== "Serviços" ? (
                  <Link
                    key={h}
                    href={h}
                    onClick={close}
                    className={cn(
                      "rounded-lg px-3 py-3 font-semibold hover:bg-white/10",
                      active(h) && "text-ember",
                    )}
                  >
                    {n}
                  </Link>
                ) : (
                  <div key={h}>
                    <button
                      onClick={() => setSub(!sub)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-3 font-semibold hover:bg-white/10"
                    >
                      {n}
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform",
                          sub && "rotate-180",
                        )}
                      />
                    </button>
                    {sub && (
                      <div className="ml-3 flex flex-col border-l-2 border-ember/40 pl-3">
                        <Link
                          href={h}
                          onClick={close}
                          className="rounded-lg px-3 py-2 text-sm font-semibold text-ember"
                        >
                          Todos os serviços
                        </Link>
                        {servicos.map((s) => (
                          <Link
                            key={s.slug}
                            href={`/servicos/${s.slug}`}
                            onClick={close}
                            className="rounded-lg px-3 py-2 text-sm text-white/85 hover:bg-white/10"
                          >
                            {s.nome}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ),
              )}
              <Button asChild variant="solid" className="mt-3">
                <Link href="/contactos" onClick={close}>
                  Solicitar atendimento
                </Link>
              </Button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
