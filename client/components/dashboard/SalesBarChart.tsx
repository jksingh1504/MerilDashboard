"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppIcon } from "@/components/AppIcon";
import { cn } from "@/lib/utils";

type ChartPoint = {
  month: string;
  thr: number;
  tkr: number;
};

type TotalChartPoint = {
  month: string;
  totalSales: number;
};

type BarChartDataPoint = ChartPoint | TotalChartPoint;

type ChartView = "split" | "total";

const barLabelStyle = {
  fill: "#475569",
  fontSize: 12,
  fontWeight: 600,
};

type SalesBarChartProps = {
  data: ChartPoint[];
  financialYear: string;
  periodLabel: string;
};

export function SalesBarChart({
  data,
  financialYear,
  periodLabel,
}: SalesBarChartProps) {
  const [chartView, setChartView] = useState<ChartView>("total");

  const chartData = useMemo<BarChartDataPoint[]>(
    () =>
      chartView === "total"
        ? data.map((item) => ({
            month: item.month,
            totalSales: item.thr + item.tkr,
          }))
        : data,
    [chartView, data],
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <AppIcon name="chartMonthly" width={22} height={22} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Monthly Surgery Sales
            </h2>
            <p className="text-sm text-slate-500">
              {chartView === "split"
                ? `THR and TKR counts by month (${financialYear}) · ${periodLabel}`
                : `Total sales by month (${financialYear}) · ${periodLabel}`}
            </p>
          </div>
        </div>

        <div className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-50 p-1">
          <ToggleButton
            active={chartView === "total"}
            onClick={() => setChartView("total")}
            label="Total Sales"
          />
          <ToggleButton
            active={chartView === "split"}
            onClick={() => setChartView("split")}
            label="THR / TKR"
          />
        </div>
      </div>

      <div className="h-80 w-full">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            No monthly data available for this financial year.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              barGap={8}
              barCategoryGap="20%"
              margin={{ top: 24, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
                vertical={false}
              />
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
              {chartView === "split" ? (
                <>
                  <Bar
                    dataKey="thr"
                    name="THR"
                    fill="#a855f7"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={48}
                  >
                    <LabelList
                      dataKey="thr"
                      position="top"
                      offset={8}
                      style={barLabelStyle}
                    />
                  </Bar>
                  <Bar
                    dataKey="tkr"
                    name="TKR"
                    fill="#f87171"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={48}
                  >
                    <LabelList
                      dataKey="tkr"
                      position="top"
                      offset={8}
                      style={barLabelStyle}
                    />
                  </Bar>
                </>
              ) : (
                <Bar
                  dataKey="totalSales"
                  name="Total Sales"
                  fill="#3b82f6"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={56}
                >
                  <LabelList
                    dataKey="totalSales"
                    position="top"
                    offset={8}
                    style={barLabelStyle}
                  />
                </Bar>
              )}
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}

type ToggleButtonProps = {
  active: boolean;
  label: string;
  onClick: () => void;
};

function ToggleButton({ active, label, onClick }: ToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "min-w-[88px] cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition",
        active
          ? "bg-indigo-600 text-white shadow-sm"
          : "text-slate-600 hover:bg-white hover:text-indigo-700",
      )}
    >
      {label}
    </button>
  );
}
