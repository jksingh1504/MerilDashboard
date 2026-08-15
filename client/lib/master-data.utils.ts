import type { MasterDataDocument } from "@/lib/master-data.types";
import {
  getCurrentFinancialYear,
  getFinancialYearOptions,
  isFutureFinancialYear,
  type FinancialYear,
} from "@/lib/financial-year";

export function getFinancialYearOptionsFromMasterData(
  record: MasterDataDocument | null | undefined,
): FinancialYear[] {
  const fallbackOptions = getFinancialYearOptions();
  const optionMap = new Map<string, FinancialYear>();

  for (const option of fallbackOptions) {
    optionMap.set(option.value, option);
  }

  for (const entry of record?.financialYears ?? []) {
    optionMap.set(entry.code, {
      value: entry.code,
      label: entry.label || entry.code,
    });
  }

  return [...optionMap.values()].sort((left, right) =>
    right.value.localeCompare(left.value),
  );
}

export function getDefaultFinancialYearValue(
  record: MasterDataDocument | null | undefined,
): string {
  const options = getFinancialYearOptionsFromMasterData(record);
  const currentValue = getCurrentFinancialYear().value;

  if (options.some((option) => option.value === currentValue)) {
    return currentValue;
  }

  const latestNonFuture = options.find(
    (option) => !isFutureFinancialYear(option.value),
  );
  if (latestNonFuture) {
    return latestNonFuture.value;
  }

  return currentValue;
}

export function isFinancialYearInMasterData(
  record: MasterDataDocument | null | undefined,
  financialYear: string,
) {
  return getFinancialYearOptionsFromMasterData(record).some(
    (option) => option.value === financialYear,
  );
}
