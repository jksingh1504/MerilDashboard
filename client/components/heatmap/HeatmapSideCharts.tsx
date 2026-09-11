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
  MANAGER_SIDEBAR_WIDTH,
  SIDE_CHARTS_HEIGHT,
} from "@/components/heatmap/heatmap.constants";
import {
  clearManagerSalesTarget,
  clearSalesAchievementTarget,
  saveManagerSalesTarget,
  saveSalesAchievementTarget,
} from "@/features/surgery/surgerySlice";
import { getSalesAchievementTarget } from "@/features/surgery/surgery.utils";
import { isAdminUser } from "@/lib/auth.utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

type PieSlice = {
  name: string;
  value: number;
};

type ManagerLegendEntry = PieSlice & {
  target: number | null;
  achievementPercent: number | null;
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
  legendDetailFormatter?: (entry: PieSlice) => string | null;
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
  className?: string;
  sidebarWidth?: string;
  legendLayout?: "inline" | "stacked";
};

function ChartArticle({
  title,
  subtitle,
  financialYear,
  legend,
  legendColors,
  legendFormatter,
  legendDetailFormatter,
  tooltipFormatter,
  children,
  action,
  paddingTop = CHART_BOX_PADDING,
  paddingBottom = CHART_BOX_PADDING,
  legendInteractive = false,
  selectedLegendIndex = 0,
  onLegendSelect,
  legendFontSize = 13,
  subtitleClassName = "text-slate-500",
  subtitleFontSize = 14,
  subtitleBold = true,
  className = "min-h-0 flex-1",
  sidebarWidth = "38%",
  legendLayout = "inline",
}: ChartArticleProps) {
  return (
    <article
      className={`flex items-stretch gap-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}
      style={{
        paddingTop,
        paddingRight: CHART_BOX_PADDING,
        paddingBottom,
        paddingLeft: CHART_BOX_PADDING_LEFT,
      }}
    >
      <div
        className="flex min-h-0 shrink-0 flex-col"
        style={{ width: sidebarWidth }}
      >
        <div className="shrink-0">
          <h3 className="text-[15px] font-bold leading-tight text-slate-900">
            {title}
          </h3>
          <p
            className={`mt-0.5 line-clamp-2 leading-snug ${subtitleBold ? "font-bold" : "font-normal"} ${subtitleClassName}`}
            style={{ fontSize: subtitleFontSize }}
            title={subtitle}
          >
            {subtitle}
          </p>
          <p className="mt-0.5 text-[12px] font-bold text-slate-400">
            {financialYear}
          </p>
        </div>

        {legend.length > 0 ? (
          <ul className="mt-1.5 min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain pr-0.5">
            {legend.map((entry, index) => {
              const isSelected =
                legendInteractive && selectedLegendIndex === index;
              const legendLabel = legendFormatter
                ? legendFormatter(entry)
                : `${entry.name} (${entry.value})`;
              const legendDetail = legendDetailFormatter?.(entry);

              if (legendInteractive) {
                return (
                  <li key={`${entry.name}-${index}`}>
                    <button
                      type="button"
                      onClick={() => onLegendSelect?.(index)}
                      title={legendDetail ? `${legendLabel} · ${legendDetail}` : legendLabel}
                      className={`flex w-full cursor-pointer rounded-md px-1 py-0.5 text-left transition ${
                        legendLayout === "stacked"
                          ? "flex-col items-start gap-0.5"
                          : "items-center gap-1.5"
                      } ${
                        isSelected
                          ? "bg-slate-100 text-slate-900"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: legendColors[index] }}
                        />
                        <span
                          className={`min-w-0 font-bold leading-tight ${
                            legendLayout === "stacked" ? "truncate" : "truncate"
                          }`}
                          style={{ fontSize: legendFontSize }}
                        >
                          {legendLayout === "stacked" ? entry.name : legendLabel}
                        </span>
                      </span>
                      {legendLayout === "stacked" && legendDetail ? (
                        <span
                          className="pl-3 text-[11px] font-semibold leading-tight text-slate-500"
                        >
                          {legendDetail}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              }

              return (
                <li
                  key={`${entry.name}-${index}`}
                  className={`flex font-bold leading-tight text-slate-600 ${
                    legendLayout === "stacked"
                      ? "flex-col items-start gap-0.5"
                      : "items-center gap-1.5"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: legendColors[index] }}
                    />
                    <span
                      className="truncate"
                      style={{ fontSize: legendFontSize }}
                    >
                      {legendLayout === "stacked" ? entry.name : legendLabel}
                    </span>
                  </span>
                  {legendLayout === "stacked" && legendDetail ? (
                    <span className="pl-3 text-[11px] font-semibold text-slate-500">
                      {legendDetail}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="min-h-0 flex-1" />
        )}

        {action ? (
          <div className="mt-1.5 max-h-[42%] shrink-0 overflow-y-auto overscroll-contain border-t border-slate-100 pt-1.5">
            {action}
          </div>
        ) : null}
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
            startAngle={90}
            endAngle={450}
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
              fontSize: "14px",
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
  disabled = false,
}: {
  mode: ManagerPieMode;
  onChange: (mode: ManagerPieMode) => void;
  disabled?: boolean;
}) {
  const isShare = mode === "share";

  return (
    <div
      className={`flex items-center gap-1.5 ${disabled ? "opacity-50" : ""}`}
      aria-disabled={disabled}
    >
      <span
        className={`text-[12px] font-bold leading-none ${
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
        onClick={() => !disabled && onChange(isShare ? "areas" : "share")}
        disabled={disabled}
        className={`relative h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors ${
          disabled ? "cursor-not-allowed" : "cursor-pointer"
        } ${isShare ? "bg-indigo-600" : "bg-slate-300"}`}
      >
        <span
          className={`block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
            isShare ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
      <span
        className={`text-[12px] font-bold leading-none ${
          isShare ? "text-slate-700" : "text-slate-400"
        }`}
      >
        FY Share
      </span>
    </div>
  );
}

function ManagerIndividualToggle({
  enabled,
  onChange,
}: {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={`text-[12px] font-bold leading-none ${
          enabled ? "text-slate-400" : "text-slate-700"
        }`}
      >
        Sales
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label="Toggle individual manager target view"
        onClick={() => onChange(!enabled)}
        className={`relative h-5 w-9 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors ${
          enabled ? "bg-indigo-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
            enabled ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
      <span
        className={`text-[12px] font-bold leading-none ${
          enabled ? "text-slate-700" : "text-slate-400"
        }`}
      >
        Individual
      </span>
    </div>
  );
}

function AchievementCenterLabel({ percent }: { percent: number }) {
  return (
    <>
      <span className="text-[18px] font-bold leading-none text-slate-900">
        {percent}%
      </span>
      <span className="mt-0.5 text-[13px] font-semibold leading-none text-slate-600">
        Achieved
      </span>
    </>
  );
}

function ManagerShareCenterLabel({ percent }: { percent: number }) {
  return (
    <>
      <span className="text-[18px] font-bold leading-none text-slate-900">
        {percent}%
      </span>
      <span className="mt-0.5 text-[13px] font-semibold leading-none text-slate-600">
        FY Share
      </span>
    </>
  );
}

function SetManagerTargetButton({
  financialYear,
  managerName,
  currentTarget,
  isSaving,
}: {
  financialYear: string;
  managerName: string;
  currentTarget: number | null;
  isSaving: boolean;
}) {
  const dispatch = useAppDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(
    currentTarget ? String(currentTarget) : "",
  );

  useEffect(() => {
    setInputValue(currentTarget ? String(currentTarget) : "");
  }, [currentTarget, managerName]);

  const handleSave = async () => {
    const parsed = Number(inputValue);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return;
    }

    await dispatch(
      saveManagerSalesTarget({
        financialYear,
        managerName,
        target: Math.round(parsed),
      }),
    ).unwrap();
    setIsEditing(false);
  };

  const handleReset = async () => {
    await dispatch(
      clearManagerSalesTarget({ financialYear, managerName }),
    ).unwrap();
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="space-y-1.5">
        <input
          type="number"
          min={1}
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          className="h-7 w-full rounded-md border border-slate-200 px-2 text-[12px] font-semibold text-slate-800 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
        />
        <div className="flex gap-1">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="cursor-pointer rounded-md bg-blue-600 px-2 py-0.5 text-[7px] font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button
            type="button"
            onClick={() => {
              setInputValue(currentTarget ? String(currentTarget) : "");
              setIsEditing(false);
            }}
            className="cursor-pointer rounded-md border border-slate-200 px-2 py-0.5 text-[7px] font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <p className="text-[12px] font-bold leading-tight text-red-600">
        {currentTarget
          ? `Target: ${currentTarget.toLocaleString("en-IN")}`
          : "No target set"}
      </p>
      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          disabled={isSaving}
          className="cursor-pointer rounded-md bg-blue-600 px-2 py-0.5 text-[7px] font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Set Target
        </button>
        {currentTarget ? (
          <button
            type="button"
            onClick={handleReset}
            disabled={isSaving}
            className="cursor-pointer rounded-md bg-black px-2 py-0.5 text-[7px] font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Resetting..." : "Reset"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function ReadOnlyTargetLabel({ target }: { target: number }) {
  return (
    <p className="text-[12px] font-bold leading-tight text-slate-600">
      Target: {target.toLocaleString("en-IN")}
    </p>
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
      <div className="space-y-1.5">
        <input
          type="number"
          min={1}
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          className="h-7 w-full rounded-md border border-slate-200 px-2 text-[12px] font-semibold text-slate-800 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
        />
        <div className="flex gap-1">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="cursor-pointer rounded-md bg-blue-600 px-2 py-0.5 text-[7px] font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button
            type="button"
            onClick={() => {
              setInputValue(String(currentTarget));
              setIsEditing(false);
            }}
            className="cursor-pointer rounded-md border border-slate-200 px-2 py-0.5 text-[7px] font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <p className="text-[12px] font-bold leading-tight text-red-600">
        Target: {currentTarget.toLocaleString("en-IN")}
      </p>
      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          disabled={isSaving}
          className="cursor-pointer rounded-md bg-blue-600 px-2 py-0.5 text-[7px] font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Set Target
        </button>
        <button
          type="button"
          onClick={handleReset}
          disabled={isSaving}
          className="cursor-pointer rounded-md bg-black px-2 py-0.5 text-[7px] font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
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
    managerTargetMutationStatus,
  } = useAppSelector((state) => state.surgery);
  const profile = useAppSelector((state) => state.user.profile);
  const isAdmin = isAdminUser(profile);
  const [selectedManagerIndex, setSelectedManagerIndex] = useState(0);
  const [managerPieMode, setManagerPieMode] = useState<ManagerPieMode>("areas");
  const [showIndividualTargets, setShowIndividualTargets] = useState(false);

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
    setShowIndividualTargets(false);
  }, [financialYear, managerStatsList.length]);

  const selectedManager =
    managerStatsList[selectedManagerIndex] ?? managerStatsList[0] ?? null;

  const managerLegendData = useMemo<ManagerLegendEntry[]>(
    () =>
      managerStatsList.map((manager) => ({
        name: manager.managerName,
        value: manager.totalSales,
        target: manager.target,
        achievementPercent: manager.achievementPercent,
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

  const managerTarget = selectedManager?.target ?? null;
  const managerAchievementPercent = selectedManager?.achievementPercent ?? null;

  const managerTargetPieData = useMemo<PieSlice[]>(() => {
    if (!selectedManager || !managerTarget || managerTarget <= 0) {
      return [];
    }

    const achievedPercent = managerAchievementPercent ?? 0;
    const achievedSlice = Math.min(100, achievedPercent);
    const remainingSlice = Math.max(0, 100 - achievedSlice);

    return [
      { name: "Achieved", value: achievedSlice },
      { name: "Remaining", value: remainingSlice },
    ];
  }, [managerAchievementPercent, managerTarget, selectedManager]);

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

  const activeManagerPieData = showIndividualTargets
    ? managerTargetPieData
    : managerPieMode === "share"
      ? managerSharePieData
      : managerAreaPieData;

  const activeManagerPieTotal = showIndividualTargets
    ? 100
    : managerPieMode === "share"
      ? totalSales
      : managerAreaPieTotal;

  const activeManagerPieColors = showIndividualTargets
    ? [ACHIEVED_COLOR, REMAINING_COLOR]
    : managerPieMode === "share"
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
      className="flex min-w-0 flex-1 flex-col gap-2"
      style={{ height: SIDE_CHARTS_HEIGHT }}
    >
      <ChartArticle
        className="min-h-0 flex-[0.85]"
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
        className="min-h-0 flex-1"
        title="Sales Achievement"
        subtitle={`${totalSales.toLocaleString("en-IN")} of ${achievementTarget.toLocaleString("en-IN")} target`}
        financialYear={financialYear}
        paddingTop={12}
        paddingBottom={12}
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
          isAdmin ? (
            <SetAchievementTargetButton
              financialYear={financialYear}
              currentTarget={achievementTarget}
              isSaving={salesTargetMutationStatus === "loading"}
            />
          ) : (
            <ReadOnlyTargetLabel target={achievementTarget} />
          )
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
        className="min-h-0 flex-[1.55]"
        title="Manager Sales"
        paddingTop={10}
        paddingBottom={10}
        sidebarWidth={MANAGER_SIDEBAR_WIDTH}
        legendLayout="stacked"
        subtitleClassName={
          selectedManager ? "text-green-600" : "text-slate-500"
        }
        subtitleFontSize={13}
        subtitleBold={false}
        subtitle={
          selectedManager
            ? showIndividualTargets
              ? managerTarget
                ? `${selectedManager.totalSales.toLocaleString("en-IN")} / ${managerTarget.toLocaleString("en-IN")} target`
                : isAdmin
                  ? "Set individual target"
                  : "No target set"
              : managerPieMode === "share"
                ? `${managerSharePercent}% of FY total (${totalSales.toLocaleString("en-IN")})`
                : `${selectedManager.totalSales.toLocaleString("en-IN")} sales · ${selectedManager.areaStats.length} areas`
            : managerStatsStatus === "loading"
              ? "Loading manager data..."
              : "No manager data available"
        }
        financialYear={financialYear}
        legend={managerLegendData}
        legendColors={managerLegendColors}
        legendFontSize={12}
        legendInteractive={managerLegendData.length > 0}
        selectedLegendIndex={selectedManagerIndex}
        onLegendSelect={setSelectedManagerIndex}
        legendFormatter={(entry) => entry.name}
        legendDetailFormatter={(entry) => {
          const salesLabel = entry.value.toLocaleString("en-IN");
          const managerEntry = entry as ManagerLegendEntry;

          if (managerEntry.target) {
            const percentLabel =
              managerEntry.achievementPercent !== null
                ? `${managerEntry.achievementPercent}%`
                : "—";
            return `${salesLabel} / ${managerEntry.target.toLocaleString("en-IN")} · ${percentLabel}`;
          }

          return `${salesLabel} sales`;
        }}
        action={
          managerLegendData.length > 0 ? (
            <div className="space-y-1.5">
              <ManagerViewToggle
                mode={managerPieMode}
                onChange={setManagerPieMode}
                disabled={showIndividualTargets}
              />
              <ManagerIndividualToggle
                enabled={showIndividualTargets}
                onChange={setShowIndividualTargets}
              />
              {showIndividualTargets && selectedManager ? (
                <>
                  {isAdmin ? (
                    <SetManagerTargetButton
                      financialYear={financialYear}
                      managerName={selectedManager.managerName}
                      currentTarget={selectedManager.target}
                      isSaving={managerTargetMutationStatus === "loading"}
                    />
                  ) : selectedManager.target ? (
                    <ReadOnlyTargetLabel target={selectedManager.target} />
                  ) : null}
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold leading-tight text-slate-600">
                    <span>THR: {selectedManager.thr.toLocaleString("en-IN")}</span>
                    <span>TKR: {selectedManager.tkr.toLocaleString("en-IN")}</span>
                    <span>FY share: {managerSharePercent}%</span>
                    <span>
                      Achv:{" "}
                      {managerAchievementPercent !== null
                        ? `${managerAchievementPercent}%`
                        : "—"}
                    </span>
                  </div>
                </>
              ) : null}
            </div>
          ) : null
        }
      >
        {managerStatsStatus === "loading" ? (
          <div className="flex h-full items-center justify-center text-[13px] font-bold text-slate-400">
            Loading...
          </div>
        ) : activeManagerPieData.length > 0 ? (
          <PieChartShell
            data={activeManagerPieData}
            colors={activeManagerPieColors}
            tooltipFormatter={(value, name) => {
              if (showIndividualTargets) {
                return [`${value}%`, name];
              }

              const percent =
                activeManagerPieTotal > 0
                  ? Math.round((Number(value) / activeManagerPieTotal) * 100)
                  : 0;
              return [`${value} (${percent}%)`, name];
            }}
            centerLabel={
              showIndividualTargets && managerAchievementPercent !== null ? (
                <AchievementCenterLabel percent={managerAchievementPercent} />
              ) : !showIndividualTargets && managerPieMode === "share" ? (
                <ManagerShareCenterLabel percent={managerSharePercent} />
              ) : undefined
            }
          />
        ) : showIndividualTargets && selectedManager ? (
          <div className="flex h-full items-center justify-center px-4 text-center text-[13px] font-bold text-slate-400">
            Set a target to view achievement
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-[13px] font-bold text-slate-400">
            No manager sales data
          </div>
        )}
      </ChartArticle>
    </div>
  );
}
