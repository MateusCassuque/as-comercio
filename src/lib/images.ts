// Imagens centralizadas. Ficheiros locais (começam por "/", em /public) ou IDs do Unsplash.
export const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

export const img = (v: string, w = 1200) => (v.startsWith("/") ? v : u(v, w));

export const IMG: Record<string, string> = {
  logo: "/logo.png",
  logoBranco: "/logo-branco.png",
  logoCompleto: "/logo-completo.jpg",
};
