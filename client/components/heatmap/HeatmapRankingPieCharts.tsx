"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { RequestStatus } from "@/features/user/userSlice";
import { useAppSelector } from "@/store/hooks";

type PieSlice = {
  name: string;
  value: number;
};

type ShareEntity = {
  name: string;
  totalSales: number;
};

const ALL_ENTITIES_VALUE = "__all__";

const SELECTED_COLOR = "#6366f1";
const OTHERS_COLOR = "#e2e8f0";

const ENTITY_PALETTE = [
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

function getSliceColor(name: string, index: number, isAllView: boolean) {
  if (!isAllView) {
    return name === "Others" ? OTHERS_COLOR : SELECTED_COLOR;
  }

  if (name === "Unassigned") {
    return OTHERS_COLOR;
  }

  return ENTITY_PALETTE[index % ENTITY_PALETTE.length];
}

type EntitySharePieCardProps = {
  title: string;
  selectId: string;
  allOptionLabel: string;
  emptyOptionLabel: string;
  centerAllLabel: string;
  entityNoun: string;
  loadingMessage: string;
  emptyMessage: string;
  entities: ShareEntity[];
  totalSales: number;
  status: RequestStatus;
  error: string | null;
  financialYear: string;
  dataKey: string | number | null | undefined;
};

function EntitySharePieCard({
  title,
  selectId,
  allOptionLabel,
  emptyOptionLabel,
  centerAllLabel,
  entityNoun,
  loadingMessage,
  emptyMessage,
  entities,
  totalSales,
  status,
  error,
  financialYear,
  dataKey,
}: EntitySharePieCardProps) {
  const [selectedName, setSelectedName] = useState(ALL_ENTITIES_VALUE);

  useEffect(() => {
    setSelectedName(ALL_ENTITIES_VALUE);
  }, [financialYear, dataKey]);

  const isAllView = selectedName === ALL_ENTITIES_VALUE;

  const selectedEntity = isAllView
    ? null
    : (entities.find((item) => item.name === selectedName) ?? null);

  const attributedSales = useMemo(
    () => entities.reduce((sum, item) => sum + item.totalSales, 0),
    [entities],
  );

  const unassignedSales = Math.max(0, totalSales - attributedSales);

  const sharePercent =
    totalSales > 0 && selectedEntity
      ? Math.round((selectedEntity.totalSales / totalSales) * 100)
      : 0;

  const pieData = useMemo<PieSlice[]>(() => {
    if (isAllView) {
      const slices = entities.map((item) => ({
        name: item.name,
        value: item.totalSales,
      }));

      if (unassignedSales > 0) {
        slices.push({ name: "Unassigned", value: unassignedSales });
      }

      return slices;
    }

    if (!selectedEntity) {
      return [];
    }

    const othersSales = Math.max(0, totalSales - selectedEntity.totalSales);

    return [
      {
        name: selectedEntity.name,
        value: selectedEntity.totalSales,
      },
      { name: "Others", value: othersSales },
    ];
  }, [entities, isAllView, selectedEntity, totalSales, unassignedSales]);

  const isLoading =
    status === "loading" || (status === "idle" && entities.length === 0);
  const hasFailed = status === "failed";
  const hasNoEntities = status === "succeeded" && entities.length === 0;

  const subtitle = isAllView
    ? `${entities.length} ${entityNoun} · ${totalSales.toLocaleString("en-IN")} total sales`
    : selectedEntity
      ? `${selectedEntity.totalSales.toLocaleString("en-IN")} of ${totalSales.toLocaleString("en-IN")} sales · ${sharePercent}%`
      : `Share of total FY ${financialYear} sales`;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>

        <label className="sr-only" htmlFor={selectId}>
          {title}
        </label>
        <select
          id={selectId}
          value={
            isAllView
              ? ALL_ENTITIES_VALUE
              : (selectedEntity?.name ?? ALL_ENTITIES_VALUE)
          }
          onChange={(event) => setSelectedName(event.target.value)}
          disabled={entities.length === 0 || isLoading}
          className="h-9 max-w-[220px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {entities.length === 0 ? (
            <option value="">{emptyOptionLabel}</option>
          ) : (
            <>
              <option value={ALL_ENTITIES_VALUE}>{allOptionLabel}</option>
              {entities.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </>
          )}
        </select>
      </div>

      {isLoading ? (
        <div className="flex h-52 items-center justify-center text-sm text-slate-500">
          {loadingMessage}
        </div>
      ) : hasFailed ? (
        <div className="flex h-52 items-center justify-center px-4 text-center text-sm text-rose-600">
          {error ?? "Failed to load sales"}
        </div>
      ) : hasNoEntities ? (
        <div className="flex h-52 items-center justify-center text-sm text-slate-500">
          {emptyMessage}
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
                  startAngle={90}
                  endAngle={450}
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
                    {entities.length}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">
                    {centerAllLabel}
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

function DistributorSharePieCard() {
  const {
    distributorStats,
    distributorStatsStatus,
    distributorStatsError,
    selectedFinancialYear,
  } = useAppSelector((state) => state.surgery);

  const entities = useMemo(
    () =>
      (distributorStats?.distributorStats ?? []).map((item) => ({
        name: item.distributorName,
        totalSales: item.totalSales,
      })),
    [distributorStats],
  );

  return (
    <EntitySharePieCard
      title="Dealer / Distributor share"
      selectId="distributor-share-select"
      allOptionLabel="All distributors"
      emptyOptionLabel="No dealers"
      centerAllLabel="dealers"
      entityNoun="distributors"
      loadingMessage="Loading dealer sales..."
      emptyMessage="No dealer/distributor sales for this FY"
      entities={entities}
      totalSales={distributorStats?.summary.totalSales ?? 0}
      status={distributorStatsStatus}
      error={distributorStatsError}
      financialYear={selectedFinancialYear}
      dataKey={distributorStats?.financialYear}
    />
  );
}

function AssistantSharePieCard() {
  const {
    assistantStats,
    assistantStatsStatus,
    assistantStatsError,
    selectedFinancialYear,
  } = useAppSelector((state) => state.surgery);

  const entities = useMemo(
    () =>
      (assistantStats?.assistantStats ?? []).map((item) => ({
        name: item.assistantName,
        totalSales: item.totalSales,
      })),
    [assistantStats],
  );

  return (
    <EntitySharePieCard
      title="Assistant share"
      selectId="assistant-share-select"
      allOptionLabel="All assistants"
      emptyOptionLabel="No assistants"
      centerAllLabel="assistants"
      entityNoun="assistants"
      loadingMessage="Loading assistant sales..."
      emptyMessage="No assistant sales for this FY"
      entities={entities}
      totalSales={assistantStats?.summary.totalSales ?? 0}
      status={assistantStatsStatus}
      error={assistantStatsError}
      financialYear={selectedFinancialYear}
      dataKey={assistantStats?.financialYear}
    />
  );
}

export function HeatmapRankingPieCharts() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <DistributorSharePieCard />
      <AssistantSharePieCard />
    </div>
  );
}
