const { AppError } = require("./AppError");
const errorMessages = require("../constants/errorMessage.constants");
const {
  istCalendarDate,
  getIstDateParts,
} = require("./istDate.utils");

function normalizeSurgeryText(value) {
  if (value === null || value === undefined) {
    return "";
  }

  const text = String(value).trim();
  return text === "--" ? "" : text;
}

function parseIstDateInput(value) {
  const text = normalizeSurgeryText(value);
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = istCalendarDate(year, month, day);

  if (
    Number.isNaN(parsed.getTime()) ||
    getIstDateParts(parsed).year !== year ||
    getIstDateParts(parsed).month !== month ||
    getIstDateParts(parsed).day !== day
  ) {
    return null;
  }

  return parsed;
}

function getMonthStartFromDate(date) {
  const { year, month } = getIstDateParts(date);
  return istCalendarDate(year, month, 1);
}

function getQuarterFromDate(date) {
  const { month } = getIstDateParts(date);

  if (month >= 4 && month <= 6) {
    return "Q1";
  }

  if (month >= 7 && month <= 9) {
    return "Q2";
  }

  if (month >= 10 && month <= 12) {
    return "Q3";
  }

  return "Q4";
}

function getFinancialYearFromDate(date) {
  const { year, month } = getIstDateParts(date);
  const fyStartYear = month >= 4 ? year : year - 1;

  return `FY${String(fyStartYear).slice(-2)}-${String(fyStartYear + 1).slice(-2)}`;
}

function normalizeProducts(products) {
  if (products === undefined || products === null) {
    return [];
  }

  if (!Array.isArray(products)) {
    throw new AppError(errorMessages.INVALID_SALES_ENTRY_PRODUCTS, 400);
  }

  return products.map((value) => normalizeSurgeryText(value)).filter(Boolean);
}

function buildSurgeryRecordFromPayload(payload = {}) {
  const surgeryDate = parseIstDateInput(payload.surgeryDate);

  if (!surgeryDate) {
    throw new AppError(errorMessages.INVALID_SALES_ENTRY_DATE, 400);
  }

  const area = normalizeSurgeryText(payload.area);
  const surgeryType = normalizeSurgeryText(payload.surgeryType);

  if (!area) {
    throw new AppError(errorMessages.MISSING_SALES_ENTRY_AREA, 400);
  }

  if (!["TKR", "THR"].includes(surgeryType)) {
    throw new AppError(errorMessages.INVALID_SALES_ENTRY_TYPE, 400);
  }

  return {
    surgeryDate,
    month: getMonthStartFromDate(surgeryDate),
    quarter: getQuarterFromDate(surgeryDate),
    financialYear: getFinancialYearFromDate(surgeryDate),
    surgeon: normalizeSurgeryText(payload.surgeon),
    hospital: normalizeSurgeryText(payload.hospital),
    surgeryType,
    area,
    assistedBy: normalizeSurgeryText(payload.assistedBy),
    distributor: normalizeSurgeryText(payload.distributor),
    manager: normalizeSurgeryText(payload.manager),
    brand: normalizeSurgeryText(payload.brand),
    products: normalizeProducts(payload.products),
  };
}

module.exports = {
  buildSurgeryRecordFromPayload,
  normalizeSurgeryText,
};
