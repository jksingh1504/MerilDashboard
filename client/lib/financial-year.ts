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
