const INDIA_TIMEZONE = "Asia/Kolkata";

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

  const fyStart = new Date(startYear, 3, 1);
  const fyEnd = new Date(endYear, 2, 31, 23, 59, 59, 999);

  const now = new Date();
  const currentMonthEnd = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
    23,
    59,
    59,
    999,
  );

  const effectiveEnd = fyEnd < currentMonthEnd ? fyEnd : currentMonthEnd;

  if (effectiveEnd < fyStart) {
    return { fyStart, fyEnd: fyStart, isEmpty: true };
  }

  return { fyStart, fyEnd: effectiveEnd, isEmpty: false };
}

function formatMonthKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function getMonthLabel(date) {
  return date.toLocaleString("en-IN", { month: "long", year: "numeric" });
}

function buildMonthRange(start, end) {
  const months = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1);

  while (cursor <= end) {
    months.push(new Date(cursor));
    cursor.setMonth(cursor.getMonth() + 1);
  }

  return months;
}

function formatDateLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

module.exports = {
  INDIA_TIMEZONE,
  parseFinancialYear,
  formatMonthKey,
  getMonthLabel,
  buildMonthRange,
  formatDateLocal,
};
