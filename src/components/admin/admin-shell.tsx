"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";

import type { Perfil } from "@/lib/permissoes";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

interface AdminShellProps {
  userName: string;
  userEmail: string;
  role: Perfil;
  children: React.ReactNode;
}

/** Estrutura do painel: menu lateral + barra de topo (só no telemóvel) + conteúdo. */
export function AdminShell({
  userName,
  userEmail,
  role,
  children,
}: AdminShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="admin-scope min-h-screen bg-[#F3F6FB] md:flex">
      <AdminSidebar
        userName={userName}
        userEmail={userEmail}
        role={role}
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-navy-800 bg-navy-900 px-4 md:hidden">
          <Link href="/admin" aria-label="Dashboard">
            <span className="inline-flex rounded-lg bg-white px-2 py-1">
              <Image
                src="/logo.png"
                alt="AS"
                width={472}
                height={292}
                className="h-7 w-auto"
              />
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/10"
            aria-label="Abrir menu"
          >
            <Menu className="h-5 w-5" strokeWidth={1.9} />
          </button>
        </header>

        {children}
      </div>
    </div>
  );
}
