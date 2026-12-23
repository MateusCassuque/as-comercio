import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...i: ClassValue[]) => twMerge(clsx(i));

// ---- Formatação usada no painel (sempre no fuso de Luanda) ----
const TZ = "Africa/Luanda";

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleString("pt-PT", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateNotTime(date: Date | string): string {
  return new Date(date).toLocaleDateString("pt-PT", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-AO", {
    style: "currency",
    currency: "AOA",
    minimumFractionDigits: 2,
  }).format(value);
}
