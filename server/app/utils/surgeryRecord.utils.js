const { AppError } = require("./AppError");
const errorMessages = require("../constants/errorMessage.constants");
const {
  istCalendarDate,
  getIstDateParts,
  formatDateInIst,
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

const PRODUCT_COLUMNS = Array.from(
  { length: 10 },
  (_, index) => `Product ${index + 1}`,
);

function expandProductValues(value) {
  const normalized = normalizeSurgeryText(value);
  if (!normalized) {
    return [];
  }

  return normalized
    .split(/,\s*/)
    .map((part) => normalizeSurgeryText(part))
    .filter(Boolean);
}

function uniqueProductEntries(values) {
  const seen = new Set();
  const entries = [];

  for (const value of values) {
    for (const part of expandProductValues(value)) {
      if (seen.has(part)) {
        continue;
      }

      seen.add(part);
      entries.push({ value: part });
    }
  }

  return entries;
}

function normalizeProducts(products) {
  if (products === undefined || products === null) {
    return [];
  }

  if (!Array.isArray(products)) {
    throw new AppError(errorMessages.INVALID_SALES_ENTRY_PRODUCTS, 400);
  }

  if (products.length === 0) {
    return [];
  }

  const firstItem = products[0];

  if (typeof firstItem === "string") {
    return PRODUCT_COLUMNS.flatMap((slot, index) => {
      const entries = uniqueProductEntries([products[index]]);

      if (entries.length === 0) {
        return [];
      }

      return [{ slot, entries }];
    });
  }

  if (typeof firstItem !== "object" || firstItem === null) {
    throw new AppError(errorMessages.INVALID_SALES_ENTRY_PRODUCTS, 400);
  }

  const slotMap = new Map(PRODUCT_COLUMNS.map((column) => [column, []]));

  for (const item of products) {
    const slot = normalizeSurgeryText(item?.slot);
    if (!slotMap.has(slot)) {
      continue;
    }

    const rawEntries = Array.isArray(item.entries)
      ? item.entries
      : Array.isArray(item.values)
        ? item.values
        : [];

    const entries = uniqueProductEntries(
      rawEntries.map((entry) =>
        typeof entry === "string" ? entry : entry?.value,
      ),
    );

    if (entries.length > 0) {
      slotMap.set(slot, entries);
    }
  }

  return PRODUCT_COLUMNS.map((slot) => ({
    slot,
    entries: slotMap.get(slot),
  })).filter((slot) => slot.entries.length > 0);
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

function serializeSurgeryRecord(record) {
  const source = record?.toJSON ? record.toJSON() : record;

  return {
    id: String(source.id ?? source._id),
    surgeryDate: formatDateInIst(source.surgeryDate),
    month: source.month ? formatDateInIst(source.month) : undefined,
    quarter: source.quarter,
    financialYear: source.financialYear,
    surgeon: source.surgeon ?? "",
    hospital: source.hospital ?? "",
    surgeryType: source.surgeryType,
    area: source.area,
    assistedBy: source.assistedBy ?? "",
    distributor: source.distributor ?? "",
    manager: source.manager ?? "",
    brand: source.brand ?? "",
    products: Array.isArray(source.products) ? source.products : [],
  };
}

module.exports = {
  buildSurgeryRecordFromPayload,
  normalizeSurgeryText,
  serializeSurgeryRecord,
};
