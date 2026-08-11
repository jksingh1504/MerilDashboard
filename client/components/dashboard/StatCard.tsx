import { AppIcon } from "@/components/AppIcon";
import { cn } from "@/lib/utils";

type StatCardProps = {
  title: string;
  value: string | number;
  subtitle: string;
  icon: "statTotalSales" | "statThr" | "statTkr" | "statDoctors";
  accent: "sky" | "violet" | "rose" | "amber";
};

const accentStyles = {
  sky: {
    card: "border-sky-100 bg-sky-50/70",
    icon: "bg-sky-500 text-white",
    value: "text-sky-950",
  },
  violet: {
    card: "border-violet-100 bg-violet-50/70",
    icon: "bg-violet-500 text-white",
    value: "text-violet-950",
  },
  rose: {
    card: "border-rose-100 bg-rose-50/70",
    icon: "bg-rose-500 text-white",
    value: "text-rose-950",
  },
  amber: {
    card: "border-amber-100 bg-amber-50/70",
    icon: "bg-amber-500 text-white",
    value: "text-amber-950",
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  accent,
}: StatCardProps) {
  const styles = accentStyles[accent];

  return (
    <article
      className={cn(
        "rounded-2xl border p-5 shadow-sm transition-shadow hover:shadow-md",
        styles.card,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-600">{title}</p>
          <p className={cn("mt-2 text-3xl font-bold tracking-tight", styles.value)}>
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
            styles.icon,
          )}
        >
          <AppIcon name={icon} width={22} height={22} />
        </div>
      </div>
    </article>
  );
}
