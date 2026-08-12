const INDIA_TIMEZONE = "Asia/Kolkata";

function istCalendarDate(year, month, day) {
  const yyyy = String(year);
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return new Date(`${yyyy}-${mm}-${dd}T00:00:00+05:30`);
}

function istEndOfDay(year, month, day) {
  const yyyy = String(year);
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return new Date(`${yyyy}-${mm}-${dd}T23:59:59.999+05:30`);
}

function daysInCalendarMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function getIstDateParts(date) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: INDIA_TIMEZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });

  const parts = formatter.formatToParts(date);

  return {
    year: Number(parts.find((part) => part.type === "year").value),
    month: Number(parts.find((part) => part.type === "month").value),
    day: Number(parts.find((part) => part.type === "day").value),
  };
}

function formatMonthKeyInIst(date) {
  const { year, month } = getIstDateParts(date);
  return `${year}-${String(month).padStart(2, "0")}`;
}

function getMonthLabelInIst(date) {
  return date.toLocaleString("en-IN", {
    timeZone: INDIA_TIMEZONE,
    month: "long",
    year: "numeric",
  });
}

function buildMonthRangeInIst(start, end) {
  const startParts = getIstDateParts(start);
  const endParts = getIstDateParts(end);
  const months = [];

  let year = startParts.year;
  let month = startParts.month;

  while (year < endParts.year || (year === endParts.year && month <= endParts.month)) {
    months.push(istCalendarDate(year, month, 1));
    month += 1;

    if (month > 12) {
      month = 1;
      year += 1;
    }
  }

  return months;
}

function formatDateInIst(date) {
  const { year, month, day } = getIstDateParts(date);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function istCurrentMonthEnd() {
  const { year, month } = getIstDateParts(new Date());
  return istEndOfDay(year, month, daysInCalendarMonth(year, month));
}

module.exports = {
  INDIA_TIMEZONE,
  istCalendarDate,
  istEndOfDay,
  getIstDateParts,
  formatMonthKeyInIst,
  getMonthLabelInIst,
  buildMonthRangeInIst,
  formatDateInIst,
  istCurrentMonthEnd,
  daysInCalendarMonth,
};
