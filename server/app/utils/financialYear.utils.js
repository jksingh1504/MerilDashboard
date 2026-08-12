const {
  INDIA_TIMEZONE,
  istCalendarDate,
  istEndOfDay,
  formatMonthKeyInIst,
  getMonthLabelInIst,
  buildMonthRangeInIst,
  formatDateInIst,
  istCurrentMonthEnd,
  daysInCalendarMonth,
} = require("./istDate.utils");

function parseFinancialYear(fy) {
  const match = String(fy).trim().match(/^FY(\d{2})-(\d{2})$/i);
  if (!match) {
    const error = new Error("Invalid financial year. Use format FY26-27");
    error.statusCode = 400;
    throw error;
  }

  const startYear = 2000 + Number(match[1]);
  const endYear = 2000 + Number(match[2]);

  if (endYear !== startYear + 1) {
    const error = new Error("Invalid financial year range");
    error.statusCode = 400;
    throw error;
  }

  const fyStart = istCalendarDate(startYear, 4, 1);
  const fyEnd = istEndOfDay(endYear, 3, daysInCalendarMonth(endYear, 3));
  const currentMonthEnd = istCurrentMonthEnd();
  const effectiveEnd = fyEnd < currentMonthEnd ? fyEnd : currentMonthEnd;

  if (effectiveEnd < fyStart) {
    return { fyStart, fyEnd: fyStart, isEmpty: true };
  }

  return { fyStart, fyEnd: effectiveEnd, isEmpty: false };
}

function formatMonthKey(date) {
  return formatMonthKeyInIst(date);
}

function getMonthLabel(date) {
  return getMonthLabelInIst(date);
}

function buildMonthRange(start, end) {
  return buildMonthRangeInIst(start, end);
}

function formatDateLocal(date) {
  return formatDateInIst(date);
}

module.exports = {
  INDIA_TIMEZONE,
  parseFinancialYear,
  formatMonthKey,
  getMonthLabel,
  buildMonthRange,
  formatDateLocal,
};
