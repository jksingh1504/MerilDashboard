"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  CHART_BOX_PADDING,
  CHART_BOX_PADDING_LEFT,
  PIE_INNER_RADIUS_PERCENT,
  PIE_OUTER_RADIUS_PERCENT,
  SIDE_CHARTS_HEIGHT,
} from "@/components/heatmap/heatmap.constants";
import {
  clearSalesAchievementTarget,
  saveSalesAchievementTarget,
} from "@/features/surgery/surgerySlice";
import { getSalesAchievementTarget } from "@/features/surgery/surgery.utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

type PieSlice = {
  name: string;
  value: number;
};

const PIE_PALETTE = [
  "#6366f1",
  "#22c55e",
  "#f97316",
  "#ec4899",
  "#14b8a6",
  "#eab308",
];

const THR_COLOR = "#a855f7";
const TKR_COLOR = "#f87171";
const ACHIEVED_COLOR = "#22c55e";
const REMAINING_COLOR = "#e2e8f0";

type ChartArticleProps = {
  title: string;
  subtitle: string;
  financialYear: string;
  legend: PieSlice[];
  legendColors: string[];
  legendFormatter?: (entry: PieSlice) => string;
  tooltipFormatter?: (value: number, name: string) => [string, string];
  children: React.ReactNode;
  action?: React.ReactNode;
  paddingTop?: number;
  paddingBottom?: number;
  legendInteractive?: boolean;
  selectedLegendIndex?: number;
  onLegendSelect?: (index: number) => void;
  legendFontSize?: number;
  subtitleClassName?: string;
  subtitleFontSize?: number;
  subtitleBold?: boolean;
};

function ChartArticle({
  title,
  subtitle,
  financialYear,
  legend,
  legendColors,
  legendFormatter,
  tooltipFormatter,
  children,
  action,
  paddingTop = CHART_BOX_PADDING,
  paddingBottom = CHART_BOX_PADDING,
  legendInteractive = false,
  selectedLegendIndex = 0,
  onLegendSelect,
  legendFontSize = 11,
  subtitleClassName = "text-slate-500",
  subtitleFontSize = 12,
  subtitleBold = true,
}: ChartArticleProps) {
  return (
    <article
      className="flex min-h-0 flex-1 items-stretch gap-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      style={{
        paddingTop,
        paddingRight: CHART_BOX_PADDING,
        paddingBottom,
        paddingLeft: CHART_BOX_PADDING_LEFT,
      }}
    >
      <div className="flex w-[36%] min-w-[100px] shrink-0 flex-col justify-center">
        <h3 className="text-[14px] font-bold leading-tight text-slate-900">
          {title}
        </h3>
        <p
          className={`mt-1 leading-snug ${subtitleBold ? "font-bold" : "font-normal"} ${subtitleClassName}`}
          style={{ fontSize: subtitleFontSize }}
        >
          {subtitle}
        </p>
        <p className="mt-1 text-[12px] font-bold text-slate-400">
          {financialYear}
        </p>
        <ul className="mt-2 space-y-1">
          {legend.map((entry, index) => {
            const isSelected = legendInteractive && selectedLegendIndex === index;
            const legendLabel = legendFormatter
              ? legendFormatter(entry)
              : `${entry.name} (${entry.value})`;

            if (legendInteractive) {
              return (
                <li key={entry.name}>
                  <button
                    type="button"
                    onClick={() => onLegendSelect?.(index)}
                    className={`flex w-full cursor-pointer items-center gap-1.5 rounded-md px-1 py-0.5 text-left font-bold leading-tight transition ${
                      isSelected
                        ? "bg-slate-100 text-slate-900"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                    style={{ fontSize: legendFontSize }}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: legendColors[index] }}
                    />
                    <span className="truncate">{legendLabel}</span>
                  </button>
                </li>
              );
            }

            return (
              <li
                key={entry.name}
                className="flex items-center gap-1.5 font-bold leading-tight text-slate-600"
                style={{ fontSize: legendFontSize }}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: legendColors[index] }}
                />
                <span className="truncate">{legendLabel}</span>
              </li>
            );
          })}
        </ul>
        {action ? <div className="mt-3">{action}</div> : null}
      </div>

      <div className="relative min-h-0 min-w-0 flex-1">{children}</div>
    </article>
  );
}

function PieChartShell({
  data,
  colors,
  tooltipFormatter,
  centerLabel,
}: {
  data: PieSlice[];
  colors: string[];
  tooltipFormatter?: (value: number, name: string) => [string, string];
  centerLabel?: React.ReactNode;
}) {
  return (
    <div className="relative h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={PIE_INNER_RADIUS_PERCENT}
            outerRadius={PIE_OUTER_RADIUS_PERCENT}
            paddingAngle={2}
            stroke="#ffffff"
            strokeWidth={2}
            isAnimationActive={false}
          >
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name) => {
              if (tooltipFormatter) {
                return tooltipFormatter(
                  Number(value ?? 0),
                  String(name ?? ""),
                );
              }

              return [String(value ?? ""), String(name ?? "")];
            }}
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              fontSize: "12px",
              fontWeight: 700,
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      {centerLabel ? (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {centerLabel}
        </div>
      ) : null}
    </div>
  );
}

const MANAGER_SHARE_COLOR = "#6366f1";
const MANAGER_OTHERS_COLOR = "#e2e8f0";

type ManagerPieMode = "areas" | "share";

function ManagerViewToggle({
  mode,
  onChange,
}: {
  mode: ManagerPieMode;
  onChange: (mode: ManagerPieMode) => void;
}) {
  const isShare = mode === "share";

  return (
    <div className="flex items-center gap-2">
      <span
        className={`text-[13px] font-bold leading-none ${
          isShare ? "text-slate-400" : "text-slate-700"
        }`}
      >
        Areas
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={isShare}
        aria-label="Toggle between area breakdown and FY sales share"
        onClick={() => onChange(isShare ? "areas" : "share")}
        className={`relative h-5 w-9 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors ${
          isShare ? "bg-indigo-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
            isShare ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
      <span
        className={`text-[13px] font-bold leading-none ${
          isShare ? "text-slate-700" : "text-slate-400"
        }`}
      >
        FY Share
      </span>
    </div>
  );
}

function AchievementCenterLabel({ percent }: { percent: number }) {
  return (
    <>
      <span className="text-[20px] font-bold leading-none text-slate-900">
        {percent}%
      </span>
      <span className="mt-1 text-[14px] font-semibold leading-none text-slate-600">
        Achieved
      </span>
    </>
  );
}

function ManagerShareCenterLabel({ percent }: { percent: number }) {
  return (
    <>
      <span className="text-[20px] font-bold leading-none text-slate-900">
        {percent}%
      </span>
      <span className="mt-1 text-[14px] font-semibold leading-none text-slate-600">
        FY Share
      </span>
    </>
  );
}

function SetAchievementTargetButton({
  financialYear,
  currentTarget,
  isSaving,
}: {
  financialYear: string;
  currentTarget: number;
  isSaving: boolean;
}) {
  const dispatch = useAppDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(String(currentTarget));

  useEffect(() => {
    setInputValue(String(currentTarget));
  }, [currentTarget]);

  const handleSave = async () => {
    const parsed = Number(inputValue);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return;
    }

    await dispatch(
      saveSalesAchievementTarget({
        financialYear,
        target: Math.round(parsed),
      }),
    ).unwrap();
    setIsEditing(false);
  };

  const handleReset = async () => {
    await dispatch(clearSalesAchievementTarget(financialYear)).unwrap();
  };

  if (isEditing) {
    return (
      <div className="space-y-2">
        <input
          type="number"
          min={1}
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          className="h-8 w-full rounded-lg border border-slate-200 px-2 text-[11px] font-bold text-slate-800 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
        />
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="cursor-pointer rounded-md bg-blue-600 px-2 py-1 text-[6px] font-black text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button
            type="button"
            onClick={() => {
              setInputValue(String(currentTarget));
              setIsEditing(false);
            }}
            className="cursor-pointer rounded-md border border-slate-200 px-2 py-1 text-[6px] font-black text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <p className="text-[13px] font-bold text-red-600">
        Target: {currentTarget.toLocaleString("en-IN")}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          disabled={isSaving}
          className="cursor-pointer rounded-md bg-blue-600 px-2 py-1 text-[6px] font-black text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Set Target
        </button>
        <button
          type="button"
          onClick={handleReset}
          disabled={isSaving}
          className="cursor-pointer rounded-md bg-black px-2 py-1 text-[6px] font-black text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Resetting..." : "Reset"}
        </button>
      </div>
    </div>
  );
}

export function HeatmapSideCharts() {
  const {
    stats,
    managerStats,
    managerStatsStatus,
    selectedFinancialYear,
    salesAchievementTargets,
    salesTargetMutationStatus,
  } = useAppSelector((state) => state.surgery);
  const [selectedManagerIndex, setSelectedManagerIndex] = useState(0);
  const [managerPieMode, setManagerPieMode] = useState<ManagerPieMode>("areas");

  const financialYear = stats?.financialYear ?? selectedFinancialYear;
  const totalThr = stats?.summary.totalThr ?? 0;
  const totalTkr = stats?.summary.totalTkr ?? 0;
  const totalSales = stats?.summary.totalSales ?? 0;

  const surgeryTypeData = useMemo<PieSlice[]>(
    () => [
      { name: "THR", value: totalThr },
      { name: "TKR", value: totalTkr },
    ],
    [totalThr, totalTkr],
  );

  const surgeryTypeTotal = totalThr + totalTkr;

  const achievementTarget = getSalesAchievementTarget(
    financialYear,
    totalSales,
    salesAchievementTargets,
  );

  const achievedPercent =
    achievementTarget > 0
      ? Math.round((totalSales / achievementTarget) * 100)
      : 100;

  const achievementPieData = useMemo<PieSlice[]>(() => {
    const achievedSlice = Math.min(100, achievedPercent);
    const remainingSlice = Math.max(0, 100 - achievedSlice);

    return [
      { name: "Achieved", value: achievedSlice },
      { name: "Remaining", value: remainingSlice },
    ];
  }, [achievedPercent]);

  const managerStatsList = managerStats?.managerStats ?? [];

  useEffect(() => {
    setSelectedManagerIndex(0);
    setManagerPieMode("areas");
  }, [financialYear, managerStatsList.length]);

  const selectedManager =
    managerStatsList[selectedManagerIndex] ?? managerStatsList[0] ?? null;

  const managerLegendData = useMemo<PieSlice[]>(
    () =>
      managerStatsList.map((manager) => ({
        name: manager.managerName,
        value: manager.totalSales,
      })),
    [managerStatsList],
  );

  const managerAreaPieData = useMemo<PieSlice[]>(() => {
    if (!selectedManager) {
      return [];
    }

    return selectedManager.areaStats.map((area) => ({
      name: area.area,
      value: area.totalSales,
    }));
  }, [selectedManager]);

  const managerAreaPieTotal = selectedManager?.totalSales ?? 0;

  const managerAreaColors = useMemo(
    () =>
      managerAreaPieData.map(
        (_, index) => PIE_PALETTE[index % PIE_PALETTE.length],
      ),
    [managerAreaPieData],
  );

  const managerSharePercent =
    totalSales > 0 && selectedManager
      ? Math.round((selectedManager.totalSales / totalSales) * 100)
      : 0;

  const managerSharePieData = useMemo<PieSlice[]>(() => {
    if (!selectedManager) {
      return [];
    }

    const othersSales = Math.max(0, totalSales - selectedManager.totalSales);

    return [
      { name: selectedManager.managerName, value: selectedManager.totalSales },
      { name: "Others", value: othersSales },
    ];
  }, [selectedManager, totalSales]);

  const activeManagerPieData =
    managerPieMode === "share" ? managerSharePieData : managerAreaPieData;

  const activeManagerPieTotal =
    managerPieMode === "share" ? totalSales : managerAreaPieTotal;

  const activeManagerPieColors =
    managerPieMode === "share"
      ? [MANAGER_SHARE_COLOR, MANAGER_OTHERS_COLOR]
      : managerAreaColors;

  const managerLegendColors = useMemo(
    () =>
      managerLegendData.map(
        (_, index) => PIE_PALETTE[index % PIE_PALETTE.length],
      ),
    [managerLegendData],
  );

  return (
    <div
      className="flex min-w-0 flex-1 flex-col gap-3"
      style={{ height: SIDE_CHARTS_HEIGHT }}
    >
      <ChartArticle
        title="Surgery Type Split"
        subtitle="THR vs TKR"
        financialYear={financialYear}
        legend={surgeryTypeData}
        legendColors={[THR_COLOR, TKR_COLOR]}
        legendFormatter={(entry) => {
          const percent =
            surgeryTypeTotal > 0
              ? Math.round((entry.value / surgeryTypeTotal) * 100)
              : 0;
          return `${entry.name}: ${entry.value} (${percent}%)`;
        }}
        tooltipFormatter={(value, name) => [
          `${value} (${surgeryTypeTotal > 0 ? Math.round((Number(value) / surgeryTypeTotal) * 100) : 0}%)`,
          name,
        ]}
      >
        <PieChartShell
          data={surgeryTypeData}
          colors={[THR_COLOR, TKR_COLOR]}
          tooltipFormatter={(value, name) => [
            `${value} (${surgeryTypeTotal > 0 ? Math.round((Number(value) / surgeryTypeTotal) * 100) : 0}%)`,
            name,
          ]}
        />
      </ChartArticle>

      <ChartArticle
        title="Sales Achievement"
        subtitle={`${totalSales.toLocaleString("en-IN")} of ${achievementTarget.toLocaleString("en-IN")} target`}
        financialYear={financialYear}
        paddingTop={36}
        paddingBottom={38}
        legend={[
          { name: "Achieved", value: achievedPercent },
          {
            name: "Remaining",
            value: Math.max(0, 100 - Math.min(100, achievedPercent)),
          },
        ]}
        legendColors={[ACHIEVED_COLOR, REMAINING_COLOR]}
        legendFormatter={(entry) =>
          entry.name === "Achieved"
            ? `${entry.value}% achieved`
            : `${entry.value}% remaining`
        }
        action={
          <SetAchievementTargetButton
            financialYear={financialYear}
            currentTarget={achievementTarget}
            isSaving={salesTargetMutationStatus === "loading"}
          />
        }
      >
        <PieChartShell
          data={achievementPieData}
          colors={[ACHIEVED_COLOR, REMAINING_COLOR]}
          tooltipFormatter={(value, name) => [`${value}%`, name]}
          centerLabel={<AchievementCenterLabel percent={achievedPercent} />}
        />
      </ChartArticle>

      <ChartArticle
        title="Manager Sales"
        paddingTop={30}
        paddingBottom={30}
        subtitleClassName={
          selectedManager ? "text-green-600" : "text-slate-500"
        }
        subtitleFontSize={13}
        subtitleBold={false}
        subtitle={
          selectedManager
            ? managerPieMode === "share"
              ? `${managerSharePercent}% of ${totalSales.toLocaleString("en-IN")} FY total sales`
              : `${selectedManager.totalSales.toLocaleString("en-IN")} surgeries across ${selectedManager.areaStats.length} areas`
            : managerStatsStatus === "loading"
              ? "Loading manager data..."
              : "No manager data available"
        }
        financialYear={financialYear}
        legend={managerLegendData}
        legendColors={managerLegendColors}
        legendFontSize={13}
        legendInteractive={managerLegendData.length > 0}
        selectedLegendIndex={selectedManagerIndex}
        onLegendSelect={setSelectedManagerIndex}
        legendFormatter={(entry) =>
          `${entry.name} (${entry.value.toLocaleString("en-IN")})`
        }
        action={
          managerLegendData.length > 0 ? (
            <ManagerViewToggle mode={managerPieMode} onChange={setManagerPieMode} />
          ) : null
        }
      >
        {managerStatsStatus === "loading" ? (
          <div className="flex h-full items-center justify-center text-[11px] font-bold text-slate-400">
            Loading...
          </div>
        ) : activeManagerPieData.length > 0 ? (
          <PieChartShell
            data={activeManagerPieData}
            colors={activeManagerPieColors}
            tooltipFormatter={(value, name) => {
              const percent =
                activeManagerPieTotal > 0
                  ? Math.round((Number(value) / activeManagerPieTotal) * 100)
                  : 0;
              return [`${value} (${percent}%)`, name];
            }}
            centerLabel={
              managerPieMode === "share" ? (
                <ManagerShareCenterLabel percent={managerSharePercent} />
              ) : undefined
            }
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[11px] font-bold text-slate-400">
            No manager sales data
          </div>
        )}
      </ChartArticle>
    </div>
  );
}
