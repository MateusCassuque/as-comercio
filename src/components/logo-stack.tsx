"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { MapPin, MessageCircle, Store, Wrench } from "lucide-react";
import { TiltCard } from "@/components/tilt-card";
import { site } from "@/lib/site";

const etiquetas = [
  {
    icon: Store,
    txt: "Comércio geral",
    pos: "-left-2 -top-4 sm:-left-6",
    rot: -6,
  },
  {
    icon: Wrench,
    txt: "Prestação de serviços",
    pos: "-right-2 bottom-14 sm:-right-6",
    rot: 5,
  },
];

// Logótipo da empresa em 3D, com etiquetas a flutuar à volta.
export function LogoStack() {
  return (
    <div className="relative mx-auto w-full max-w-xl px-4 py-8">
      <div className="absolute inset-4 rounded-[3rem] bg-gradient-to-br from-mist via-white to-ember/20" />

      <TiltCard
        max={6}
        radius="rounded-[2rem]"
        innerClassName="bg-white p-3 shadow-2xl ring-1 ring-black/5"
      >
        <div className="relative overflow-hidden rounded-[1.4rem] bg-white">
          <Image
            src="/logo-completo.jpg"
            alt="Logótipo da AS Comércio Geral e Prestação de Serviços"
            width={1060}
            height={510}
            sizes="(min-width:1024px) 520px, 90vw"
            className="h-auto w-full"
          />
          <div className="flex items-center gap-2 border-t border-slate-100 bg-mist px-4 py-3 text-sm font-semibold text-navy">
            <MapPin className="h-4 w-4 text-ember-dark" />
            {site.moradaCurta}
          </div>
        </div>
      </TiltCard>

      {etiquetas.map((e, i) => (
        <motion.div
          key={e.txt}
          initial={{ opacity: 0, y: -40, rotate: e.rot * 3 }}
          whileInView={{ opacity: 1, y: 0, rotate: e.rot }}
          viewport={{ once: true }}
          transition={{
            type: "spring",
            stiffness: 70,
            damping: 12,
            delay: 0.3 + i * 0.15,
          }}
          whileHover={{ rotate: 0, scale: 1.08, zIndex: 30 }}
          className={
            "absolute z-20 flex items-center gap-2 rounded-2xl bg-navy px-4 py-2.5 text-sm font-semibold text-white shadow-2xl ring-1 ring-white/20 " +
            e.pos
          }
        >
          <e.icon className="h-4 w-4 text-ember" />
          {e.txt}
        </motion.div>
      ))}

      {site.whatsapp && (
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.7 }}
          className="absolute -bottom-1 left-6 z-20 flex items-center gap-2 rounded-2xl bg-[#25D366] px-4 py-2 text-sm font-bold text-white shadow-2xl"
        >
          <MessageCircle className="h-4 w-4" />
          {site.whatsapp}
        </motion.div>
      )}
    </div>
  );
}
