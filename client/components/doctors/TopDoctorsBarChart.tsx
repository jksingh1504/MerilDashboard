"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppIcon } from "@/components/AppIcon";
import type { DoctorStat } from "@/features/surgery/surgery.types";
import { cn } from "@/lib/utils";

const BAR_COLORS = [
  "#6366f1",
  "#22c55e",
  "#f97316",
  "#ec4899",
  "#14b8a6",
  "#eab308",
  "#a855f7",
  "#f87171",
  "#3b82f6",
  "#84cc16",
];

const barLabelStyle = {
  fill: "#475569",
  fontSize: 12,
  fontWeight: 600,
};

type ChartView = "split" | "total";

type TopDoctorsBarChartProps = {
  doctors: DoctorStat[];
  financialYear: string;
};

function truncateDoctorName(name: string, maxLength = 22) {
  if (name.length <= maxLength) {
    return name;
  }

  return `${name.slice(0, maxLength - 1)}…`;
}

export function TopDoctorsBarChart({
  doctors,
  financialYear,
}: TopDoctorsBarChartProps) {
  const [chartView, setChartView] = useState<ChartView>("total");

  const chartData = useMemo(
    () =>
      [...doctors]
        .sort((a, b) => b.totalSurgeries - a.totalSurgeries)
        .slice(0, 10)
        .map((doctor) => ({
          doctorName: doctor.doctorName,
          totalSurgeries: doctor.totalSurgeries,
          thr: doctor.thr,
          tkr: doctor.tkr,
        })),
    [doctors],
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-nowrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
            <AppIcon name="navDoctors" width={22} height={22} />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-slate-900">
              Top 10 Doctors by Surgeries
            </h2>
            <p className="text-sm text-slate-500">
              {chartView === "split"
                ? `THR and TKR counts by doctor (${financialYear})`
                : `Total surgeries by doctor (${financialYear})`}
            </p>
          </div>
        </div>

        <div className="relative inline-grid shrink-0 grid-cols-2 rounded-full border border-amber-200 bg-amber-50/80 p-1">
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-amber-300 shadow-sm transition-transform duration-300 ease-in-out motion-reduce:transition-none",
              chartView === "split" && "translate-x-full",
            )}
          />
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

      <div className="h-[320px] w-full">
        {chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            No doctor data available for this financial year.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={chartData}
              margin={{ top: 8, right: 40, left: 8, bottom: 8 }}
              barGap={8}
              barCategoryGap={4}
            >
              <CartesianGrid
                strokeDasharray="2 4"
                stroke="#cbd5e1"
                strokeOpacity={0.55}
                horizontal
                vertical={false}
              />
              <XAxis
                type="number"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
                allowDecimals={false}
              />
              <YAxis
                type="category"
                dataKey="doctorName"
                axisLine={false}
                tickLine={false}
                width={160}
                tick={{ fill: "#64748b", fontSize: 12 }}
                tickFormatter={(value) => truncateDoctorName(String(value))}
              />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
                }}
                formatter={(value, name) => {
                  if (name === "totalSurgeries") {
                    return [value, "Total Surgeries"];
                  }

                  return [value, name];
                }}
              />
              {chartView === "split" ? (
                <>
                  <Legend
                    iconType="circle"
                    wrapperStyle={{ paddingTop: "12px", fontSize: "13px" }}
                  />
                  <Bar
                    dataKey="thr"
                    name="THR"
                    fill="#a855f7"
                    radius={[0, 8, 8, 0]}
                    maxBarSize={11.4}
                  >
                    <LabelList
                      dataKey="thr"
                      position="right"
                      offset={6}
                      style={barLabelStyle}
                    />
                  </Bar>
                  <Bar
                    dataKey="tkr"
                    name="TKR"
                    fill="#f87171"
                    radius={[0, 8, 8, 0]}
                    maxBarSize={5.4}
                  >
                    <LabelList
                      dataKey="tkr"
                      position="right"
                      offset={6}
                      style={barLabelStyle}
                    />
                  </Bar>
                </>
              ) : (
                <Bar
                  dataKey="totalSurgeries"
                  name="Total Surgeries"
                  radius={[0, 8, 8, 0]}
                  maxBarSize={14.4}
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={entry.doctorName}
                      fill={BAR_COLORS[index % BAR_COLORS.length]}
                    />
                  ))}
                  <LabelList
                    dataKey="totalSurgeries"
                    position="right"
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
      aria-pressed={active}
      className={cn(
        "relative z-10 w-full cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-200",
        active
          ? "text-amber-950"
          : "text-slate-600",
      )}
    >
      {label}
    </button>
  );
}
