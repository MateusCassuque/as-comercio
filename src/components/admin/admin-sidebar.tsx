"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Receipt,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

import { SignOutButton } from "@/components/admin/sign-out-button";
import { PERFIL_LABEL, type Perfil } from "@/lib/permissoes";
import { cn } from "@/lib/utils";

type Item = { label: string; href: string; icon: LucideIcon };
type Group = { title: string; items: Item[] };

// Consulta vê só o que é seu; o administrador vê tudo.
function gruposPara(role: Perfil): Group[] {
  const isAdmin = role === "ADMIN";
  const visaoGeral: Group = {
    title: "Visão geral",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  };

  // Agente e Consulta: leads, clientes e processos (só os que lhes dizem respeito).
  if (!isAdmin) {
    return [
      visaoGeral,
      {
        title: "Comercial",
        items: [
          { label: "Leads", href: "/admin/leads", icon: Inbox },
          { label: "Clientes", href: "/admin/clientes", icon: Users },
          {
            label: role === "AGENTE" ? "Os meus processos" : "Processos",
            href: "/admin/processos",
            icon: Briefcase,
          },
        ],
      },
    ];
  }

  return [
    visaoGeral,
    {
      title: "Comercial",
      items: [
        { label: "Leads", href: "/admin/leads", icon: Inbox },
        { label: "Clientes", href: "/admin/clientes", icon: Users },
        { label: "Processos", href: "/admin/processos", icon: Briefcase },
      ],
    },
    {
      title: "Finanças",
      items: [
        { label: "Faturas", href: "/admin/faturas", icon: Receipt },
        { label: "Financeiro", href: "/admin/financeiro", icon: Wallet },
      ],
    },
    {
      title: "Sistema",
      items: [
        { label: "Utilizadores", href: "/admin/utilizadores", icon: UserCog },
      ],
    },
  ];
}

interface AdminSidebarProps {
  userName: string;
  userEmail: string;
  role: Perfil;
  /** Gaveta aberta (só mobile): o estado vive no AdminShell. */
  isOpen: boolean;
  onClose: () => void;
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

const linkBase =
  "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors";

export function AdminSidebar({
  userName,
  userEmail,
  role,
  isOpen,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const groups = gruposPara(role);

  const ativo = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/60 backdrop-blur-sm md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col bg-navy-900 text-white transition-transform duration-300 ease-in-out",
          "md:sticky md:top-0 md:z-auto md:h-screen md:w-64 md:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-[72px] items-center justify-between px-5">
          <Link href="/admin" onClick={onClose} aria-label="Dashboard">
            <span className="flex items-center gap-3">
              <span className="inline-flex rounded-xl bg-white px-2.5 py-1.5">
                <Image
                  src="/logo.png"
                  alt="AS"
                  width={472}
                  height={292}
                  className="h-9 w-auto"
                />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-sm font-bold text-white">
                  Comércio Geral
                </span>
                <span className="block text-[10px] uppercase tracking-widest text-white/50">
                  Painel de gestão
                </span>
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white md:hidden"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" strokeWidth={1.9} />
          </button>
        </div>

        <nav
          className="flex-1 space-y-6 overflow-y-auto px-3 py-4"
          aria-label="Painel"
        >
          {groups.map((group) => (
            <div key={group.title}>
              <p className="px-3 text-xs font-semibold text-white/40">
                {group.title}
              </p>
              <div className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const isActive = ativo(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        linkBase,
                        isActive
                          ? "bg-white/10 text-white"
                          : "text-white/65 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-2 h-[calc(100%-1rem)] w-1 rounded-r-full bg-accent-500" />
                      )}
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Em baixo: definições, site e terminar sessão */}
        <div className="border-t border-white/10 p-4">
          <div className="space-y-1">
            <Link
              href="/admin/definicoes"
              onClick={onClose}
              aria-current={ativo("/admin/definicoes") ? "page" : undefined}
              className={cn(
                linkBase,
                ativo("/admin/definicoes")
                  ? "bg-white/10 text-white"
                  : "text-white/65 hover:bg-white/5 hover:text-white",
              )}
            >
              <Settings className="h-[18px] w-[18px]" strokeWidth={1.8} />
              Definições
            </Link>
            <Link
              href="/"
              target="_blank"
              className={cn(
                linkBase,
                "text-white/50 hover:bg-white/5 hover:text-white",
              )}
            >
              <ExternalLink className="h-[18px] w-[18px]" strokeWidth={1.8} />
              Ver o site
            </Link>
          </div>

          <div className="mt-3 flex items-center gap-3 border-t border-white/10 px-1 pt-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-500 text-sm font-bold text-white">
              {initials(userName) || "A"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {userName}
              </p>
              <p className="flex items-center gap-1 truncate text-xs text-white/50">
                {role === "ADMIN" && (
                  <ShieldCheck className="h-3 w-3 shrink-0 text-accent-400" />
                )}
                {PERFIL_LABEL[role]}
              </p>
            </div>
          </div>
          <p className="mt-1 truncate px-1 text-xs text-white/40">
            {userEmail}
          </p>
          <SignOutButton />
        </div>
      </aside>
    </>
  );
}
