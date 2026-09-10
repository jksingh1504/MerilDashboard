"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import type { AreaStat } from "@/features/surgery/surgery.types";
import {
  buildDistrictSalesLookup,
  getOutOfStateAreas,
  getUnmappedAreas,
} from "@/features/surgery/areaDistrictMap";
import {
  buildHeatColorScale,
  getHeatColorFromScale,
} from "@/features/surgery/surgery.utils";
import { HeatmapSideCharts } from "@/components/heatmap/HeatmapSideCharts";
import { HeatmapRankingPieCharts } from "@/components/heatmap/HeatmapRankingPieCharts";
import { MAP_HEIGHT, MAP_WIDTH } from "@/components/heatmap/heatmap.constants";

const ChhattisgarhMap = dynamic(
  () =>
    import("@/components/heatmap/ChhattisgarhMap").then(
      (module) => module.ChhattisgarhMap,
    ),
  {
    ssr: false,
    loading: () => <MapLoadingState />,
  },
);

type SalesHeatmapProps = {
  areaStats: AreaStat[];
  financialYear: string;
};

export function SalesHeatmap({ areaStats, financialYear }: SalesHeatmapProps) {
  const districtSales = buildDistrictSalesLookup(areaStats);
  const districtValues = Array.from(districtSales.values());
  const heatColorScale = useMemo(
    () => buildHeatColorScale(districtValues.map((item) => item.totalSales)),
    [areaStats],
  );

  const unmappedAreas = getUnmappedAreas(areaStats);
  const outOfStateAreas = getOutOfStateAreas(areaStats);

  if (areaStats.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-700">
          No area sales data for {financialYear}
        </p>
      </div>
    );
  }

  const rankedDistricts = [...districtValues].sort(
    (a, b) => b.totalSales - a.totalSales,
  );

  return (
    <div className="space-y-6">
      <div className="flex min-w-0 items-start justify-start gap-4 xl:gap-6">
        <ChhattisgarhMap areaStats={areaStats} financialYear={financialYear} />
        <div className="min-w-[320px] flex-1">
          <HeatmapSideCharts />
        </div>
      </div>

      <HeatmapRankingPieCharts />

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-slate-900">
          District sales ranking
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Hover districts on the map for THR/TKR breakdown
        </p>
        <div className="mt-4 max-h-64 overflow-y-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-white text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="pb-2 pr-4 font-medium">District</th>
                <th className="pb-2 pr-4 font-medium">Total</th>
                <th className="pb-2 pr-4 font-medium">THR</th>
                <th className="pb-2 font-medium">TKR</th>
              </tr>
            </thead>
            <tbody>
              {rankedDistricts.map((item) => (
                <tr key={item.district} className="border-t border-slate-100">
                  <td className="py-2 pr-4 font-medium text-slate-800">
                    <span
                      className="mr-2 inline-block h-3 w-3 rounded-full"
                      style={{
                        backgroundColor: getHeatColorFromScale(
                          item.totalSales,
                          heatColorScale,
                        ),
                      }}
                    />
                    {item.district}
                  </td>
                  <td className="py-2 pr-4 tabular-nums text-slate-700">
                    {item.totalSales}
                  </td>
                  <td className="py-2 pr-4 tabular-nums text-slate-600">
                    {item.thr}
                  </td>
                  <td className="py-2 tabular-nums text-slate-600">
                    {item.tkr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {unmappedAreas.length > 0 || outOfStateAreas.length > 0 ? (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {unmappedAreas.length > 0 ? (
            <p>
              Unmapped areas (not shown on map):{" "}
              {unmappedAreas.map((item) => item.area).join(", ")}
            </p>
          ) : null}
          {outOfStateAreas.length > 0 ? (
            <p className={unmappedAreas.length > 0 ? "mt-1" : undefined}>
              Out-of-state areas:{" "}
              {outOfStateAreas
                .map((item) => `${item.area} (${item.totalSales})`)
                .join(", ")}
            </p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

function MapLoadingState() {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-2xl border border-slate-200"
      style={{ height: MAP_HEIGHT, width: MAP_WIDTH, background: "#cffbe7" }}
    >
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
        Preparing map...
      </div>
    </div>
  );
}
