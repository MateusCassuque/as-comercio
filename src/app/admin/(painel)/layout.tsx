import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Painel",
  robots: { index: false, follow: false },
};

// As páginas do painel dependem da sessão e dos dados atuais.
export const dynamic = "force-dynamic";

export default async function PainelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <AdminShell userName={user.nome} userEmail={user.email} role={user.role}>
      {children}
    </AdminShell>
  );
}
