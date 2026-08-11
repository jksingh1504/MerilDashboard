import type { MonthlyStat } from "@/features/surgery/surgery.types";

export function formatChartMonth(monthStat: MonthlyStat) {
  const [year, month] = monthStat.month.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);

  return date.toLocaleString("en-IN", { month: "short" });
}

export function toChartData(monthlyStats: MonthlyStat[]) {
  return monthlyStats.map((item) => ({
    month: formatChartMonth(item),
    thr: item.thr,
    tkr: item.tkr,
  }));
}
