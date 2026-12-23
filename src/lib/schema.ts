import { z } from "zod";

export const schema = z.object({
  nome: z.string().min(2, "Indique o seu nome"),
  telefone: z
    .string()
    .regex(/^[+\d][\d\s]{7,}$/, "Indique um número de telefone válido"),
  destino: z.string().optional(),
  mensagem: z.string().optional(),
});

export type ContactoInput = z.infer<typeof schema>;
