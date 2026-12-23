import { site } from "@/lib/site";

// Dados da empresa emissora, usados no PDF das faturas.
// Preencha o NIF para ele aparecer na fatura.
export const EMPRESA = {
  nome: site.nomeLegal,
  morada: site.morada,
  nif: "",
  telefone: site.telefone || site.whatsapp,
  email: site.email,
};
