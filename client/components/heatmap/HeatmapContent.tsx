"use client";

import { SalesHeatmap } from "@/components/heatmap/SalesHeatmap";
import { MAP_HEIGHT, MAP_WIDTH, SIDE_CHARTS_HEIGHT } from "@/components/heatmap/heatmap.constants";
import { fetchFinancialYearStats, fetchManagerSalesStats, fetchDistributorSalesStats, fetchAssistantSalesStats } from "@/features/surgery/surgerySlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function HeatmapContent() {
  const dispatch = useAppDispatch();
  const { stats, status, error, selectedFinancialYear } = useAppSelector(
    (state) => state.surgery,
  );

  if (status === "loading" && !stats) {
    return <HeatmapSkeleton />;
  }

  if (status === "failed" && !stats) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm font-semibold text-rose-700">
          Failed to load heatmap data
        </p>
        <p className="mt-1 text-sm text-rose-600">{error}</p>
        <button
          type="button"
          onClick={() => {
            dispatch(
              fetchFinancialYearStats({ financialYear: selectedFinancialYear }),
            );
            dispatch(
              fetchManagerSalesStats({ financialYear: selectedFinancialYear }),
            );
            dispatch(
              fetchDistributorSalesStats({
                financialYear: selectedFinancialYear,
              }),
            );
            dispatch(
              fetchAssistantSalesStats({
                financialYear: selectedFinancialYear,
              }),
            );
          }}
          className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!stats) {
    return <HeatmapSkeleton />;
  }

  return (
    <SalesHeatmap
      areaStats={stats.areaStats ?? []}
      financialYear={selectedFinancialYear}
    />
  );
}

function HeatmapSkeleton() {
  return (
    <div className="flex items-start justify-start gap-6">
      <div
        className="shrink-0 animate-pulse rounded-2xl bg-slate-200"
        style={{ height: MAP_HEIGHT, width: MAP_WIDTH }}
      />
      <div
        className="flex min-w-0 flex-1 flex-col gap-3"
        style={{ height: SIDE_CHARTS_HEIGHT }}
      >
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="min-h-0 flex-1 animate-pulse rounded-2xl bg-slate-200"
          />
        ))}
      </div>
    </div>
  );
}
