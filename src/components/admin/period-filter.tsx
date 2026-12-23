import Link from "next/link";
import { Button } from "@/components/admin/ui/button";
import { presets, type Periodo } from "@/lib/datas";
import { cn } from "@/lib/utils";

type Props = {
  basePath: string;
  periodo: Periodo;
  // Outros filtros a manter ao mudar o período (ex.: estado, pesquisa).
  extra?: Record<string, string | undefined>;
};

function href(base: string, params: Record<string, string | undefined>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
  const s = q.toString();
  return s ? `${base}?${s}` : base;
}

// Atalhos de período + intervalo de datas à escolha (formulário GET).
export function PeriodFilter({ basePath, periodo, extra = {} }: Props) {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-white p-4 shadow-soft">
      <div className="flex flex-wrap gap-2">
        {presets.map(([valor, rotulo]) => (
          <Link
            key={valor}
            href={href(basePath, { ...extra, periodo: valor })}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors",
              periodo.preset === valor
                ? "bg-navy-700 text-white"
                : "bg-navy-50 text-navy-600 hover:bg-navy-100",
            )}
          >
            {rotulo}
          </Link>
        ))}
      </div>

      <form
        method="get"
        action={basePath}
        className="flex flex-wrap items-end gap-3"
      >
        {Object.entries(extra).map(
          ([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />,
        )}
        <label className="text-xs font-semibold text-slate-500">
          De
          <input
            type="date"
            name="de"
            defaultValue={periodo.deStr}
            className="mt-1 block h-10 rounded-lg border border-input px-3 text-sm text-navy-700"
          />
        </label>
        <label className="text-xs font-semibold text-slate-500">
          Até
          <input
            type="date"
            name="ate"
            defaultValue={periodo.ateStr}
            className="mt-1 block h-10 rounded-lg border border-input px-3 text-sm text-navy-700"
          />
        </label>
        <Button type="submit" variant="primary" size="sm">
          Filtrar
        </Button>
        <p className="pb-2 text-sm text-slate-500">
          A mostrar: <strong>{periodo.rotulo}</strong>
        </p>
      </form>
    </div>
  );
}
