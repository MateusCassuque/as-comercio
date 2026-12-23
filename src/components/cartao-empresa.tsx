"use client";

import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import { TiltCard } from "@/components/tilt-card";
import { Magnetic } from "@/components/magnetic";
import { Button } from "@/components/ui/button";
import { waLink } from "@/lib/leads";
import { site } from "@/lib/site";

// Cartão de visita em 3D, usado como chamada para a ação.
export function CartaoEmpresa({ className }: { className?: string }) {
  return (
    <TiltCard
      max={7}
      radius="rounded-[1.75rem]"
      className={className}
      innerClassName="bg-white text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)]"
    >
      <div className="grid overflow-hidden rounded-[1.75rem] md:grid-cols-[1fr_auto]">
        <div className="relative p-7 md:p-9">
          <Image
            src="/logo.png"
            alt={site.name}
            width={472}
            height={292}
            className="h-16 w-auto md:h-20"
          />
          <p className="mt-3 font-display text-sm font-bold uppercase tracking-[.18em] text-navy">
            {site.slogan}
          </p>

          <ul className="mt-6 space-y-3 text-sm text-slate-600">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ember-dark" />
              {site.morada}
            </li>
            {site.whatsapp && (
              <li className="flex gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#1fa855]" />
                WhatsApp {site.whatsapp}
              </li>
            )}
            {site.email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-ember-dark" />
                {site.email}
              </li>
            )}
          </ul>
        </div>

        <div className="relative flex flex-col items-center justify-center gap-4 border-t-2 border-dashed border-slate-200 bg-gradient-to-br from-ember to-ember-dark p-7 text-navy-deep md:border-l-2 md:border-t-0 md:px-10">
          <span className="absolute -top-3 left-1/2 hidden h-6 w-6 -translate-x-1/2 rounded-full bg-navy-deep md:block" />
          <span className="absolute -bottom-3 left-1/2 hidden h-6 w-6 -translate-x-1/2 rounded-full bg-navy-deep md:block" />
          <p className="text-center font-display text-xl font-bold leading-tight">
            Precisa de um
            <br />
            orçamento?
          </p>
          <Magnetic>
            <Button asChild variant="navy">
              <Link href="/contactos">Pedir agora</Link>
            </Button>
          </Magnetic>
          {site.whatsapp && (
            <a
              href={waLink(site.whatsapp, "Olá! Gostaria de um orçamento.")}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold underline-offset-4 hover:underline"
            >
              ou fale por WhatsApp
            </a>
          )}
        </div>
      </div>
    </TiltCard>
  );
}
