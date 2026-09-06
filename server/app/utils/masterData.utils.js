const { AppError } = require("./AppError");
const errorMessages = require("../constants/errorMessage.constants");
const { getIstDateParts } = require("./istDate.utils");

const MASTER_DATA_KEY = "default";
const PRODUCT_COLUMNS = Array.from({ length: 10 }, (_, index) => `Product ${index + 1}`);

function normalizeMasterDataText(value) {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).trim();
}

function parseFinancialYearCode(code) {
  const match = String(code).trim().match(/^FY(\d{2})-(\d{2})$/i);
  if (!match) {
    return null;
  }

  const startYear = 2000 + Number(match[1]);
  const endYear = 2000 + Number(match[2]);

  if (endYear !== startYear + 1) {
    return null;
  }

  return {
    code: `FY${match[1]}-${match[2]}`.toUpperCase(),
    startYear,
  };
}

function getCurrentFinancialYearCode(date = new Date()) {
  const { year, month } = getIstDateParts(date);
  const fyStartYear = month >= 4 ? year : year - 1;

  return `FY${String(fyStartYear).slice(-2)}-${String(fyStartYear + 1).slice(-2)}`;
}

function isFutureFinancialYearCode(code, date = new Date()) {
  const parsed = parseFinancialYearCode(code);
  if (!parsed) {
    return false;
  }

  const currentParsed = parseFinancialYearCode(getCurrentFinancialYearCode(date));
  if (!currentParsed) {
    return false;
  }

  return parsed.startYear > currentParsed.startYear;
}

function normalizeFinancialYear(value) {
  const text = normalizeMasterDataText(value);
  if (!text || text === "--") {
    return null;
  }

  if (/^FY\d{2}-\d{2}$/i.test(text)) {
    const code = text.toUpperCase();
    const match = code.match(/^FY(\d{2})-(\d{2})$/);
    const startYear = 2000 + Number(match[1]);
    const endYear = 2000 + Number(match[2]);
    return { code, label: `${startYear}-${endYear}` };
  }

  const match = text.match(/^(\d{4})-(\d{4})$/);
  if (!match) {
    return null;
  }

  return {
    code: `FY${match[1].slice(-2)}-${match[2].slice(-2)}`,
    label: text,
  };
}

function uniqueSorted(values) {
  return [...new Set(values.filter((value) => value !== ""))].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base" }),
  );
}

function normalizeStringArray(values, fieldName) {
  if (values === undefined) {
    return undefined;
  }

  if (!Array.isArray(values)) {
    throw new AppError(`${fieldName} must be an array`, 400);
  }

  return uniqueSorted(values.map((value) => normalizeMasterDataText(value)));
}

function normalizeAreas(areas) {
  if (areas === undefined) {
    return undefined;
  }

  if (!Array.isArray(areas)) {
    throw new AppError(errorMessages.INVALID_MASTER_DATA_AREAS, 400);
  }

  return areas
    .map((area) => ({
      name: normalizeMasterDataText(typeof area === "string" ? area : area?.name),
      location: normalizeMasterDataText(
        typeof area === "string" ? "" : area?.location,
      ),
    }))
    .filter((area) => area.name !== "")
    .sort((a, b) => a.name.localeCompare(b.name));
}

function normalizeFinancialYears(financialYears) {
  if (financialYears === undefined) {
    return undefined;
  }

  if (!Array.isArray(financialYears)) {
    throw new AppError(errorMessages.INVALID_MASTER_DATA_FINANCIAL_YEARS, 400);
  }

  const map = new Map();

  for (const entry of financialYears) {
    if (typeof entry === "string") {
      const normalized = normalizeFinancialYear(entry);
      if (normalized) {
        map.set(normalized.code, normalized);
      }
      continue;
    }

    const code = normalizeMasterDataText(entry?.code).toUpperCase();
    const label = normalizeMasterDataText(entry?.label);
    if (code && label) {
      map.set(code.toUpperCase(), { code: code.toUpperCase(), label });
    }
  }

  return [...map.values()].sort((a, b) => a.code.localeCompare(b.code));
}

function splitProductCellValues(value) {
  const normalized = normalizeMasterDataText(
    typeof value === "string" ? value : value?.value,
  );
  if (!normalized || normalized === "--") {
    return [];
  }

  return normalized
    .split(/,\s*/)
    .map((part) => normalizeMasterDataText(part))
    .filter((part) => part !== "" && part !== "--");
}

function normalizeProductEntries(entries) {
  if (!Array.isArray(entries)) {
    return [];
  }

  return uniqueSorted(entries.flatMap((entry) => splitProductCellValues(entry))).map(
    (value) => ({ value }),
  );
}

function normalizeProducts(products) {
  if (products === undefined) {
    return undefined;
  }

  if (!Array.isArray(products)) {
    throw new AppError(errorMessages.INVALID_MASTER_DATA_PRODUCTS, 400);
  }

  const slotMap = new Map(
    PRODUCT_COLUMNS.map((column) => [column, []]),
  );

  for (const entry of products) {
    const slot = normalizeMasterDataText(entry?.slot);
    if (!slotMap.has(slot)) {
      continue;
    }

    const normalizedEntries = normalizeProductEntries(entry?.entries);
    const legacyValues = Array.isArray(entry?.values)
      ? normalizeProductEntries(entry.values)
      : [];
    const combinedValues = uniqueSorted([
      ...slotMap.get(slot).map((item) => item.value),
      ...normalizedEntries.map((item) => item.value),
      ...legacyValues.map((item) => item.value),
    ]);

    slotMap.set(
      slot,
      combinedValues.map((value) => ({ value })),
    );
  }

  return PRODUCT_COLUMNS.map((column) => ({
    slot: column,
    entries: slotMap.get(column) ?? [],
  }));
}

function sanitizeMasterDataPayload(payload = {}) {
  const next = { ...payload };

  if (next.key !== undefined) {
    next.key = normalizeMasterDataText(next.key) || MASTER_DATA_KEY;
  }

  const financialYears = normalizeFinancialYears(next.financialYears);
  if (financialYears !== undefined) {
    next.financialYears = financialYears;
  }

  const quarters = normalizeStringArray(next.quarters, "quarters");
  if (quarters !== undefined) {
    next.quarters = quarters;
  }

  const surgeryTypes = normalizeStringArray(next.surgeryTypes, "surgeryTypes");
  if (surgeryTypes !== undefined) {
    next.surgeryTypes = surgeryTypes;
  }

  const areas = normalizeAreas(next.areas);
  if (areas !== undefined) {
    next.areas = areas;
  }

  for (const field of [
    "surgeons",
    "hospitals",
    "distributors",
    "managers",
    "assistedBy",
    "brands",
  ]) {
    const values = normalizeStringArray(next[field], field);
    if (values !== undefined) {
      next[field] = values;
    }
  }

  const products = normalizeProducts(next.products);
  if (products !== undefined) {
    next.products = products;
  }

  if (next.source !== undefined) {
    next.source = {
      file: normalizeMasterDataText(next.source.file) || "master-data.xlsx",
      sheets: normalizeStringArray(next.source.sheets, "source.sheets") ?? [],
      seededAt: next.source.seededAt ? new Date(next.source.seededAt) : new Date(),
    };
  }

  return next;
}

const EDITABLE_MASTER_DATA_CATEGORIES = new Set([
  "surgeons",
  "hospitals",
  "areas",
  "distributors",
  "managers",
  "assistedBy",
  "brands",
  "products",
  "financialYears",
  "quarters",
]);

const CATEGORY_LABELS = {
  surgeons: "Surgeons",
  hospitals: "Hospitals",
  areas: "Areas",
  distributors: "Distributors",
  managers: "Managers",
  assistedBy: "Assisted By",
  brands: "Brands",
  products: "Products",
  financialYears: "Financial Years",
  quarters: "Quarters",
};

function getCategoryLabel(categoryId) {
  return CATEGORY_LABELS[categoryId] ?? categoryId;
}

function entriesEqual(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

function normalizeEntryValue(categoryId, value) {
  if (!EDITABLE_MASTER_DATA_CATEGORIES.has(categoryId)) {
    throw new AppError(errorMessages.INVALID_MASTER_DATA_CHANGE, 400);
  }

  if (categoryId === "areas") {
    const [area] = normalizeAreas([value]);
    if (!area) {
      throw new AppError(errorMessages.MISSING_MASTER_DATA_AREA, 400);
    }
    return area;
  }

  if (categoryId === "financialYears") {
    if (typeof value === "string") {
      const normalized = normalizeFinancialYear(value);
      if (!normalized) {
        throw new AppError(errorMessages.INVALID_FINANCIAL_YEAR, 400);
      }
      return normalized;
    }

    const code = normalizeMasterDataText(value?.code).toUpperCase();
    const label = normalizeMasterDataText(value?.label);
    if (!code || !label) {
      throw new AppError(errorMessages.INVALID_FINANCIAL_YEAR, 400);
    }
    return { code, label };
  }

  if (categoryId === "products") {
    const slot = normalizeMasterDataText(value?.slot);
    if (!PRODUCT_COLUMNS.includes(slot)) {
      throw new AppError(errorMessages.INVALID_MASTER_DATA_PRODUCTS, 400);
    }

    const entries = normalizeProductEntries(value?.entries ?? value?.values);

    if (entries.length === 0) {
      throw new AppError(errorMessages.INVALID_MASTER_DATA_PRODUCTS_CREATE, 400);
    }

    return { slot, entries };
  }

  const text = normalizeMasterDataText(value);
  if (text === "") {
    throw new AppError(errorMessages.INVALID_MASTER_DATA_CHANGE, 400);
  }

  if (categoryId === "quarters" && !["Q1", "Q2", "Q3", "Q4"].includes(text)) {
    throw new AppError(errorMessages.INVALID_MASTER_DATA_QUARTER, 400);
  }

  return text;
}

function sortCategoryEntries(categoryId, entries) {
  if (categoryId === "areas") {
    return normalizeAreas(entries);
  }

  if (categoryId === "financialYears") {
    return normalizeFinancialYears(entries);
  }

  if (categoryId === "products") {
    return normalizeProducts(entries);
  }

  return uniqueSorted(
    entries.map((entry) =>
      typeof entry === "string" ? normalizeMasterDataText(entry) : entry,
    ),
  );
}

function validatePendingChangePayload(payload = {}) {
  const categoryId = normalizeMasterDataText(payload.categoryId);
  const mode = normalizeMasterDataText(payload.mode) || "create";

  if (!EDITABLE_MASTER_DATA_CATEGORIES.has(categoryId)) {
    throw new AppError(errorMessages.INVALID_MASTER_DATA_CHANGE, 400);
  }

  if (mode === "delete") {
    if (categoryId !== "financialYears") {
      throw new AppError(errorMessages.MASTER_DATA_DELETE_NOT_ALLOWED, 403);
    }

    const next = normalizeEntryValue(categoryId, payload.next);

    if (!isFutureFinancialYearCode(next.code)) {
      throw new AppError(errorMessages.MASTER_DATA_FY_DELETE_NOT_ALLOWED, 403);
    }

    return {
      categoryId,
      mode: "delete",
      next,
    };
  }

  if (mode !== "create") {
    throw new AppError(errorMessages.MASTER_DATA_UPDATE_NOT_ALLOWED, 403);
  }

  if (payload.index !== null && payload.index !== undefined) {
    throw new AppError(errorMessages.INVALID_MASTER_DATA_CHANGE, 400);
  }

  const next = normalizeEntryValue(categoryId, payload.next);

  return {
    categoryId,
    mode: "create",
    next,
  };
}

function applyPendingChange(document, pendingChange) {
  const { categoryId, mode, next } = pendingChange;

  if (mode === "delete") {
    if (categoryId !== "financialYears") {
      throw new AppError(errorMessages.MASTER_DATA_DELETE_NOT_ALLOWED, 403);
    }

    const entries = [...document.financialYears];
    const index = entries.findIndex(
      (entry) =>
        normalizeMasterDataText(entry?.code).toUpperCase() === next.code,
    );

    if (index === -1) {
      throw new AppError(errorMessages.MASTER_DATA_ENTRY_NOT_FOUND, 404);
    }

    entries.splice(index, 1);
    document.financialYears = sortCategoryEntries(categoryId, entries);
    return document;
  }

  if (categoryId === "products") {
    const products = normalizeProducts(document.products);
    const slotIndex = products.findIndex((entry) => entry.slot === next.slot);

    if (slotIndex === -1) {
      throw new AppError(errorMessages.INVALID_MASTER_DATA_PRODUCTS, 400);
    }

    const existingValues = new Set(
      products[slotIndex].entries.map((entry) => entry.value),
    );
    const newEntries = next.entries.filter(
      (entry) => !existingValues.has(entry.value),
    );

    if (newEntries.length === 0) {
      throw new AppError(errorMessages.MASTER_DATA_DUPLICATE_ENTRY, 409);
    }

    products[slotIndex] = {
      slot: next.slot,
      entries: normalizeProductEntries([
        ...products[slotIndex].entries,
        ...newEntries,
      ]),
    };
    document.products = products;
    return document;
  }

  const entries = [...document[categoryId]];
  const duplicate = entries.some((entry) => entriesEqual(entry, next));

  if (duplicate) {
    throw new AppError(errorMessages.MASTER_DATA_DUPLICATE_ENTRY, 409);
  }

  entries.push(next);
  document[categoryId] = sortCategoryEntries(categoryId, entries);
  return document;
}

module.exports = {
  MASTER_DATA_KEY,
  PRODUCT_COLUMNS,
  sanitizeMasterDataPayload,
  normalizeFinancialYear,
  parseFinancialYearCode,
  getCurrentFinancialYearCode,
  isFutureFinancialYearCode,
  validatePendingChangePayload,
  applyPendingChange,
  getCategoryLabel,
  EDITABLE_MASTER_DATA_CATEGORIES,
};
