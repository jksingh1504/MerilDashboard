const STORAGE_KEY = "meril-dashboard:sales-achievement-targets";

export type SalesAchievementTargets = Record<string, number>;

export function readSalesAchievementTargets(): SalesAchievementTargets {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw) as SalesAchievementTargets;
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function writeSalesAchievementTarget(
  financialYear: string,
  target: number,
): SalesAchievementTargets {
  const next = {
    ...readSalesAchievementTargets(),
    [financialYear]: target,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function removeSalesAchievementTarget(
  financialYear: string,
): SalesAchievementTargets {
  const next = { ...readSalesAchievementTargets() };
  delete next[financialYear];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function getSalesAchievementTarget(
  financialYear: string,
  totalSales: number,
  storedTargets: SalesAchievementTargets,
) {
  const stored = storedTargets[financialYear];
  if (stored === undefined || stored <= 0) {
    return totalSales;
  }

  return stored;
}
