"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppIcon } from "@/components/AppIcon";
import type { MonthlySalesPoint } from "@/lib/sample-data";

type SalesBarChartProps = {
  data: MonthlySalesPoint[];
};

export function SalesBarChart({ data }: SalesBarChartProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
          <AppIcon name="chartMonthly" width={22} height={22} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Monthly Surgery Sales
          </h2>
          <p className="text-sm text-slate-500">
            THR and TKR counts by month (FY26-27 sample)
          </p>
        </div>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={8} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: "#f8fafc" }}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
              }}
            />
            <Legend
              iconType="circle"
              wrapperStyle={{ paddingTop: "12px", fontSize: "13px" }}
            />
            <Bar
              dataKey="thr"
              name="THR"
              fill="#8b5cf6"
              radius={[8, 8, 0, 0]}
              maxBarSize={48}
            />
            <Bar
              dataKey="tkr"
              name="TKR"
              fill="#0ea5e9"
              radius={[8, 8, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
