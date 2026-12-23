// Datas no fuso de Luanda (UTC+1, sem horário de verão).
const HORA = 3_600_000;
export const DIA = 24 * HORA;
const OFFSET = HORA;

// Instante em que começa o dia (00:00 em Luanda).
export function inicioDia(d: Date) {
  const local = new Date(d.getTime() + OFFSET);
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() - OFFSET);
}

export function inicios(agora = new Date()) {
  const local = new Date(agora.getTime() + OFFSET);
  const hoje = inicioDia(agora);
  const diaSemana = (local.getUTCDay() + 6) % 7; // segunda-feira = 0

  return {
    hoje,
    semana: new Date(hoje.getTime() - diaSemana * DIA),
    mes: new Date(
      Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1) - OFFSET,
    ),
    ano: new Date(Date.UTC(local.getUTCFullYear(), 0, 1) - OFFSET),
  };
}

// "2026-10-03" -> instante 00:00 em Luanda.
export function parseDia(s?: string) {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return undefined;
  const d = new Date(`${s}T00:00:00+01:00`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export function chaveDia(d: Date) {
  return new Date(d.getTime() + OFFSET).toISOString().slice(0, 10);
}

export function chaveMes(d: Date) {
  return chaveDia(d).slice(0, 7);
}

export function fmtDataHora(d: Date) {
  return d.toLocaleString("pt-PT", {
    timeZone: "Africa/Luanda",
    dateStyle: "short",
    timeStyle: "short",
  });
}

export type Periodo = {
  de?: Date;
  ate?: Date; // exclusivo
  deStr: string;
  ateStr: string;
  rotulo: string;
  preset: string;
};

export const presets = [
  ["hoje", "Hoje"],
  ["7d", "7 dias"],
  ["30d", "30 dias"],
  ["mes", "Este mês"],
  ["ano", "Este ano"],
  ["tudo", "Tudo"],
] as const;

type Params = { periodo?: string; de?: string; ate?: string };

export function resolverPeriodo(sp: Params, agora = new Date()): Periodo {
  const k = inicios(agora);
  const amanha = new Date(k.hoje.getTime() + DIA);

  const montar = (
    de: Date | undefined,
    ate: Date | undefined,
    rotulo: string,
    preset: string,
  ): Periodo => ({
    de,
    ate,
    rotulo,
    preset,
    deStr: de ? chaveDia(de) : "",
    ateStr: ate ? chaveDia(new Date(ate.getTime() - DIA)) : "",
  });

  // Datas escolhidas à mão têm prioridade sobre os atalhos.
  const deCustom = parseDia(sp.de);
  const ateCustom = parseDia(sp.ate);
  if (deCustom || ateCustom) {
    return montar(
      deCustom,
      ateCustom ? new Date(ateCustom.getTime() + DIA) : undefined,
      "Período personalizado",
      "custom",
    );
  }

  switch (sp.periodo) {
    case "hoje":
      return montar(k.hoje, amanha, "Hoje", "hoje");
    case "7d":
      return montar(
        new Date(amanha.getTime() - 7 * DIA),
        amanha,
        "Últimos 7 dias",
        "7d",
      );
    case "mes":
      return montar(k.mes, amanha, "Este mês", "mes");
    case "ano":
      return montar(k.ano, amanha, "Este ano", "ano");
    case "tudo":
      return montar(undefined, undefined, "Todo o período", "tudo");
    default:
      return montar(
        new Date(amanha.getTime() - 30 * DIA),
        amanha,
        "Últimos 30 dias",
        "30d",
      );
  }
}

// Filtro Prisma para o campo criadoEm.
export function whereData(p: Periodo) {
  if (!p.de && !p.ate) return {};
  return {
    criadoEm: {
      ...(p.de && { gte: p.de }),
      ...(p.ate && { lt: p.ate }),
    },
  };
}

// Intervalo { gte, lt } para qualquer campo de data; undefined = sem limite.
export function intervalo(p: Periodo) {
  if (!p.de && !p.ate) return undefined;
  return {
    ...(p.de && { gte: p.de }),
    ...(p.ate && { lt: p.ate }),
  };
}

export function dentro(p: Periodo, d: Date) {
  return (!p.de || d >= p.de) && (!p.ate || d < p.ate);
}
