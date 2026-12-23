/** Idade em anos completos a partir de uma data (string "AAAA-MM-DD" ou Date). */
export function calcularIdade(
  nascimento?: string | Date | null,
  hoje = new Date(),
): number | null {
  if (!nascimento) return null;
  const d = new Date(nascimento);
  if (Number.isNaN(d.getTime())) return null;
  let idade = hoje.getUTCFullYear() - d.getUTCFullYear();
  const antes =
    hoje.getUTCMonth() < d.getUTCMonth() ||
    (hoje.getUTCMonth() === d.getUTCMonth() &&
      hoje.getUTCDate() < d.getUTCDate());
  if (antes) idade -= 1;
  return idade >= 0 ? idade : null;
}

/** Meses até uma data (negativo se já passou). */
export function mesesAte(
  data?: Date | string | null,
  hoje = new Date(),
): number | null {
  if (!data) return null;
  const d = new Date(data);
  if (Number.isNaN(d.getTime())) return null;
  return (
    (d.getUTCFullYear() - hoje.getUTCFullYear()) * 12 +
    (d.getUTCMonth() - hoje.getUTCMonth())
  );
}

export function toDateInput(date: Date | string | null | undefined) {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 10);
}
