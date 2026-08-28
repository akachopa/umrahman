import { cn } from "@/lib/cn";
import { TrendingDown, TrendingUp } from "lucide-react";

export function KpiCard({
  label,
  value,
  hint,
  delta,
  alert,
}: {
  label: string;
  value: string;
  hint?: string;
  delta?: number;
  alert?: boolean;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className={cn("card p-5", alert && "ring-1 ring-danger/30")}>
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">{value}</p>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {delta !== undefined ? (
          <span className={cn("inline-flex items-center gap-1", up ? "text-success" : "text-danger")}>
            {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {Math.abs(delta).toFixed(1)}% vs bulan lalu
          </span>
        ) : null}
        {hint ? <span className="text-muted">{hint}</span> : null}
      </div>
    </div>
  );
}
