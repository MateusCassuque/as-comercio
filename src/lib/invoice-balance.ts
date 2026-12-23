/**
 * Cálculo do valor em falta de um processo faturado em parcelas.
 * Código puro (sem base de dados) — usado no formulário, em tempo real, e no servidor.
 */

export const round2 = (n: number) =>
  Math.round((n + Number.EPSILON) * 100) / 100;

export interface BalanceInput {
  /** Valor total do processo. */
  total: number;
  /** Soma das faturas anteriores deste processo (sem canceladas). */
  previouslyInvoiced: number;
  /** Valor desta fatura. */
  amount: number;
  /** "Não falta mais nada": força o valor em falta a zero. */
  settles?: boolean;
}

export interface Balance {
  total: number;
  previouslyInvoiced: number;
  amount: number;
  /** Faturado até aqui, incluindo esta fatura. */
  invoicedAfter: number;
  /** Quanto falta faturar depois desta fatura. */
  remaining: number;
  /** Quanto se faturou a mais do que o valor do processo (0 se não há excesso). */
  excess: number;
  /** Quanto faltava antes desta fatura (o que seria "o restante"). */
  remainingBefore: number;
}

export function computeBalance({
  total,
  previouslyInvoiced,
  amount,
  settles = false,
}: BalanceInput): Balance {
  const invoicedAfter = round2(previouslyInvoiced + amount);
  const remainingRaw = round2(total - invoicedAfter);

  return {
    total: round2(total),
    previouslyInvoiced: round2(previouslyInvoiced),
    amount: round2(amount),
    invoicedAfter,
    remaining: settles ? 0 : Math.max(remainingRaw, 0),
    excess: Math.max(-remainingRaw, 0),
    remainingBefore: Math.max(round2(total - previouslyInvoiced), 0),
  };
}
