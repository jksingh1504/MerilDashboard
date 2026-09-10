"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useAppSelector } from "@/store/hooks";

type PieSlice = {
  name: string;
  value: number;
};

const ALL_DISTRIBUTORS_VALUE = "__all__";

const DEALER_COLOR = "#6366f1";
const OTHERS_COLOR = "#e2e8f0";

const DISTRIBUTOR_PALETTE = [
  "#6366f1",
  "#22c55e",
  "#f97316",
  "#ec4899",
  "#14b8a6",
  "#eab308",
  "#8b5cf6",
  "#06b6d4",
  "#f43f5e",
  "#84cc16",
];

const PLACEHOLDER_DATA: PieSlice[] = [
  { name: "Segment A", value: 1 },
  { name: "Segment B", value: 1 },
];

const PLACEHOLDER_COLORS = ["#c7d2fe", "#e2e8f0"];

function getSliceColor(name: string, index: number, isAllView: boolean) {
  if (!isAllView) {
    return name === "Others" ? OTHERS_COLOR : DEALER_COLOR;
  }

  if (name === "Unassigned") {
    return OTHERS_COLOR;
  }

  return DISTRIBUTOR_PALETTE[index % DISTRIBUTOR_PALETTE.length];
}

function DistributorSharePieCard() {
  const {
    distributorStats,
    distributorStatsStatus,
    distributorStatsError,
    selectedFinancialYear,
  } = useAppSelector((state) => state.surgery);

  const distributors = distributorStats?.distributorStats ?? [];
  const totalSales = distributorStats?.summary.totalSales ?? 0;

  const [selectedName, setSelectedName] = useState(ALL_DISTRIBUTORS_VALUE);

  useEffect(() => {
    setSelectedName(ALL_DISTRIBUTORS_VALUE);
  }, [selectedFinancialYear, distributorStats]);

  const isAllView = selectedName === ALL_DISTRIBUTORS_VALUE;

  const selectedDistributor = isAllView
    ? null
    : (distributors.find((item) => item.distributorName === selectedName) ??
      null);

  const attributedSales = useMemo(
    () => distributors.reduce((sum, item) => sum + item.totalSales, 0),
    [distributors],
  );

  const unassignedSales = Math.max(0, totalSales - attributedSales);

  const sharePercent =
    totalSales > 0 && selectedDistributor
      ? Math.round((selectedDistributor.totalSales / totalSales) * 100)
      : 0;

  const pieData = useMemo<PieSlice[]>(() => {
    if (isAllView) {
      const slices = distributors.map((item) => ({
        name: item.distributorName,
        value: item.totalSales,
      }));

      if (unassignedSales > 0) {
        slices.push({ name: "Unassigned", value: unassignedSales });
      }

      return slices;
    }

    if (!selectedDistributor) {
      return [];
    }

    const othersSales = Math.max(0, totalSales - selectedDistributor.totalSales);

    return [
      {
        name: selectedDistributor.distributorName,
        value: selectedDistributor.totalSales,
      },
      { name: "Others", value: othersSales },
    ];
  }, [
    distributors,
    isAllView,
    selectedDistributor,
    totalSales,
    unassignedSales,
  ]);

  const isLoading = distributorStatsStatus === "loading" && !distributorStats;
  const hasFailed = distributorStatsStatus === "failed" && !distributorStats;
  const hasNoDistributors =
    distributorStatsStatus === "succeeded" && distributors.length === 0;

  const subtitle = isAllView
    ? `${distributors.length} distributors · ${totalSales.toLocaleString("en-IN")} total sales`
    : selectedDistributor
      ? `${selectedDistributor.totalSales.toLocaleString("en-IN")} of ${totalSales.toLocaleString("en-IN")} sales · ${sharePercent}%`
      : `Share of total FY ${selectedFinancialYear} sales`;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900">
            Dealer / Distributor share
          </h3>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>

        <label className="sr-only" htmlFor="distributor-share-select">
          Select dealer
        </label>
        <select
          id="distributor-share-select"
          value={
            isAllView
              ? ALL_DISTRIBUTORS_VALUE
              : (selectedDistributor?.distributorName ?? ALL_DISTRIBUTORS_VALUE)
          }
          onChange={(event) => setSelectedName(event.target.value)}
          disabled={distributors.length === 0 || isLoading}
          className="h-9 max-w-[220px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {distributors.length === 0 ? (
            <option value="">No dealers</option>
          ) : (
            <>
              <option value={ALL_DISTRIBUTORS_VALUE}>All distributors</option>
              {distributors.map((item) => (
                <option key={item.distributorName} value={item.distributorName}>
                  {item.distributorName}
                </option>
              ))}
            </>
          )}
        </select>
      </div>

      {isLoading ? (
        <div className="flex h-52 items-center justify-center text-sm text-slate-500">
          Loading dealer sales...
        </div>
      ) : hasFailed ? (
        <div className="flex h-52 items-center justify-center px-4 text-center text-sm text-rose-600">
          {distributorStatsError ?? "Failed to load dealer sales"}
        </div>
      ) : hasNoDistributors ? (
        <div className="flex h-52 items-center justify-center text-sm text-slate-500">
          No dealer/distributor sales for this FY
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <div className="relative h-52 w-52 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="52%"
                  outerRadius="78%"
                  paddingAngle={2}
                  stroke="#ffffff"
                  strokeWidth={2}
                  isAnimationActive={false}
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={getSliceColor(entry.name, index, isAllView)}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => {
                    const numeric = Number(value ?? 0);
                    const percent =
                      totalSales > 0
                        ? Math.round((numeric / totalSales) * 100)
                        : 0;
                    return [
                      `(${numeric.toLocaleString("en-IN")} products) ${percent}%`,
                      String(name ?? ""),
                    ];
                  }}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              {isAllView ? (
                <>
                  <p className="text-lg font-bold tabular-nums text-slate-900">
                    {distributors.length}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">
                    dealers
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xl font-bold tabular-nums text-slate-900">
                    {sharePercent}%
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">share</p>
                </>
              )}
            </div>
          </div>

          <ul className="max-h-52 min-w-0 flex-1 space-y-2 overflow-y-auto overscroll-contain text-sm">
            {pieData.map((entry, index) => {
              const percent =
                totalSales > 0 ? Math.round((entry.value / totalSales) * 100) : 0;

              return (
                <li
                  key={entry.name}
                  className="flex items-center justify-between gap-2 text-slate-600"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: getSliceColor(
                          entry.name,
                          index,
                          isAllView,
                        ),
                      }}
                    />
                    <span className="truncate font-medium text-slate-800">
                      {entry.name}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums text-slate-500">
                    ({entry.value.toLocaleString("en-IN")} products) {percent}%
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </article>
  );
}

function PlaceholderPieCard({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="h-52 w-52 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={PLACEHOLDER_DATA}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="52%"
                outerRadius="78%"
                paddingAngle={2}
                stroke="#ffffff"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {PLACEHOLDER_DATA.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={PLACEHOLDER_COLORS[index % PLACEHOLDER_COLORS.length]}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <ul className="min-w-0 flex-1 space-y-2 text-sm">
          {PLACEHOLDER_DATA.map((entry, index) => (
            <li key={entry.name} className="flex items-center gap-2 text-slate-600">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor:
                    PLACEHOLDER_COLORS[index % PLACEHOLDER_COLORS.length],
                }}
              />
              <span className="truncate">{entry.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function HeatmapRankingPieCharts() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <DistributorSharePieCard />
      <PlaceholderPieCard
        title="Pie chart 2"
        subtitle="Data coming next — placeholder UI"
      />
    </div>
  );
}
