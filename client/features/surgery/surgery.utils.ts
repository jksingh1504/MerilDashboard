import type { AreaStat, MonthlyStat } from "@/features/surgery/surgery.types";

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

type Rgb = { r: number; g: number; b: number };

/** Light green → light yellow → medium orange → medium red. */
const HEAT_STOPS: Rgb[] = [
  { r: 134, g: 239, b: 172 },
  { r: 254, g: 240, b: 138 },
  { r: 251, g: 146, b: 60 },
  { r: 248, g: 113, b: 113 },
];

function lerp(start: number, end: number, ratio: number) {
  return start + (end - start) * ratio;
}

function lerpColor(from: Rgb, to: Rgb, ratio: number): Rgb {
  return {
    r: Math.round(lerp(from.r, to.r, ratio)),
    g: Math.round(lerp(from.g, to.g, ratio)),
    b: Math.round(lerp(from.b, to.b, ratio)),
  };
}

function rgbToString(color: Rgb) {
  return `rgb(${color.r}, ${color.g}, ${color.b})`;
}

function getHeatColorFromPercent(percent: number) {
  const ratio = Math.min(100, Math.max(0, percent)) / 100;
  const lastIndex = HEAT_STOPS.length - 1;

  if (ratio >= 1) {
    return rgbToString(HEAT_STOPS[lastIndex]);
  }

  const scaled = ratio * lastIndex;
  const segmentIndex = Math.min(Math.floor(scaled), lastIndex - 1);
  const segmentRatio = scaled - segmentIndex;

  return rgbToString(
    lerpColor(HEAT_STOPS[segmentIndex], HEAT_STOPS[segmentIndex + 1], segmentRatio),
  );
}

/**
 * Assigns a distinct color to every unique sales total in the dataset.
 * Identical totals share the same color; ranks are spread evenly across
 * light green → light yellow → medium orange → medium red.
 */
export function buildHeatColorScale(salesValues: number[]) {
  const uniqueSorted = [...new Set(salesValues)].sort((a, b) => a - b);
  const scale = new Map<number, string>();

  if (uniqueSorted.length === 0) {
    return scale;
  }

  if (uniqueSorted.length === 1) {
    scale.set(uniqueSorted[0], getHeatColorFromPercent(100));
    return scale;
  }

  uniqueSorted.forEach((value, index) => {
    const percent = (index / (uniqueSorted.length - 1)) * 100;
    scale.set(value, getHeatColorFromPercent(percent));
  });

  return scale;
}

export function getHeatColorFromScale(
  value: number,
  colorScale: Map<number, string>,
  fallback = "#e2e8f0",
) {
  return colorScale.get(value) ?? fallback;
}

/** @deprecated Use buildHeatColorScale for distinct per-value colors. */
export function getHeatPercent(value: number, min: number, max: number) {
  if (max <= min) {
    return value > 0 ? 100 : 0;
  }

  const ratio = (value - min) / (max - min);
  return Math.min(100, Math.max(0, ratio * 100));
}

/** @deprecated Use getHeatColorFromScale with buildHeatColorScale. */
export function getHeatColor(value: number, min: number, max: number) {
  return getHeatColorFromPercent(getHeatPercent(value, min, max));
}

export function getHeatTextColorFromPercent(percent: number) {
  return percent > 75 ? "#991b1b" : "#334155";
}

/** @deprecated Use getHeatTextColorFromPercent with rank percent. */
export function getHeatTextColor(value: number, min: number, max: number) {
  return getHeatTextColorFromPercent(getHeatPercent(value, min, max));
}

export function getAreaHeatRange(areaStats: AreaStat[]) {
  if (areaStats.length === 0) {
    return { min: 0, max: 0 };
  }

  const sales = areaStats.map((item) => item.totalSales);
  return {
    min: Math.min(...sales),
    max: Math.max(...sales),
  };
}

export function getSalesAchievementTarget(
  financialYear: string,
  totalSales: number,
  storedTargets: Record<string, number>,
) {
  const stored = storedTargets[financialYear];
  if (stored === undefined || stored <= 0) {
    return totalSales;
  }

  return stored;
}
