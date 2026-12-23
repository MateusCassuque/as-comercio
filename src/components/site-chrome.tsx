"use client";

import { usePathname } from "next/navigation";

type Props = {
  topo: React.ReactNode;
  rodape: React.ReactNode;
  extra?: React.ReactNode;
  children: React.ReactNode;
};

// Mostra cabeçalho, rodapé e extras apenas no site público.
// No painel interno (/admin) só aparece o conteúdo da página.
export function SiteChrome({ topo, rodape, extra, children }: Props) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return <>{children}</>;

  return (
    <>
      {topo}
      {children}
      {rodape}
      {extra}
    </>
  );
}
