export type FinancialYear = {
  value: string;
  label: string;
};

const FIRST_FY_START_YEAR = 2021;

function getCurrentFyStartYear(date = new Date()) {
  const month = date.getMonth();
  const year = date.getFullYear();

  return month >= 3 ? year : year - 1;
}

function formatFinancialYear(startYear: number): FinancialYear {
  const endYearShort = String(startYear + 1).slice(-2);
  const startYearShort = String(startYear).slice(-2);

  return {
    value: `FY${startYearShort}-${endYearShort}`,
    label: `FY${startYearShort}-${endYearShort}`,
  };
}

export function getFinancialYearOptions(date = new Date()): FinancialYear[] {
  const currentStartYear = getCurrentFyStartYear(date);
  const options: FinancialYear[] = [];

  for (let year = FIRST_FY_START_YEAR; year <= currentStartYear; year += 1) {
    options.push(formatFinancialYear(year));
  }

  return options.reverse();
}

export function getCurrentFinancialYear(date = new Date()): FinancialYear {
  return formatFinancialYear(getCurrentFyStartYear(date));
}

export function parseFinancialYearStartYear(code: string): number | null {
  const match = code.trim().match(/^FY(\d{2})-(\d{2})$/i);
  if (!match) {
    return null;
  }

  const startYear = 2000 + Number(match[1]);
  const endYear = 2000 + Number(match[2]);

  if (endYear !== startYear + 1) {
    return null;
  }

  return startYear;
}

export function isFutureFinancialYear(code: string, date = new Date()): boolean {
  const startYear = parseFinancialYearStartYear(code);
  if (startYear === null) {
    return false;
  }

  return startYear > getCurrentFyStartYear(date);
}

export type FinancialYearMonthOption = {
  value: string;
  label: string;
};

/** Months in the FY (Apr → Mar), stopping at the current month for the active FY. */
export function getFinancialYearMonthOptions(
  code: string,
  date = new Date(),
): FinancialYearMonthOption[] {
  const startYear = parseFinancialYearStartYear(code);
  if (startYear === null) {
    return [];
  }

  const currentYear = date.getFullYear();
  const currentMonth = date.getMonth() + 1;
  const options: FinancialYearMonthOption[] = [];

  for (let offset = 0; offset < 12; offset += 1) {
    const calendarMonth = ((3 + offset) % 12) + 1;
    const year = calendarMonth >= 4 ? startYear : startYear + 1;

    if (
      year > currentYear ||
      (year === currentYear && calendarMonth > currentMonth)
    ) {
      break;
    }

    options.push({
      value: `${year}-${String(calendarMonth).padStart(2, "0")}`,
      label: new Date(year, calendarMonth - 1, 1).toLocaleString("en-IN", {
        month: "long",
        year: "numeric",
      }),
    });
  }

  return options;
}
