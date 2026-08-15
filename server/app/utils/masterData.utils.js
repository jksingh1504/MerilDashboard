const XLSX = require("xlsx");
const { AppError } = require("./AppError");
const errorMessages = require("../constants/errorMessage.constants");

const MASTER_DATA_KEY = "default";
const MASTER_DATA_SHEET = "Master Data";
const DROPDOWN_SHEET = "Dropdown Lists";
const CALC_DATA_SHEET = "Calc_Data";
const PRODUCT_COLUMNS = Array.from({ length: 10 }, (_, index) => `Product ${index + 1}`);

function normalizeText(value) {
  if (value === null || value === undefined) {
    return "";
  }

  const text = String(value).trim();
  return text === "--" ? "" : text;
}

function normalizeFinancialYear(value) {
  const text = normalizeText(value);
  if (!text) {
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
  return [...new Set(values.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base" }),
  );
}

function addUniqueValue(set, value) {
  const normalized = normalizeText(value);
  if (normalized) {
    set.add(normalized);
  }
}

function readSheetRows(workbook, sheetName) {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    return [];
  }

  return XLSX.utils.sheet_to_json(sheet, { defval: "" });
}

function collectReferenceRows(workbook) {
  return [
    ...readSheetRows(workbook, MASTER_DATA_SHEET),
    ...readSheetRows(workbook, DROPDOWN_SHEET),
  ];
}

function buildBrandCatalog(rows) {
  const catalogMap = new Map();

  for (const row of rows) {
    const brand = normalizeText(row.Brand);
    if (!brand) {
      continue;
    }

    const products = PRODUCT_COLUMNS.map((column) => normalizeText(row[column])).filter(
      Boolean,
    );

    if (!catalogMap.has(brand)) {
      catalogMap.set(brand, new Set());
    }

    for (const product of products) {
      catalogMap.get(brand).add(product);
    }
  }

  return [...catalogMap.entries()]
    .map(([brand, products]) => ({
      brand,
      products: uniqueSorted([...products]),
    }))
    .sort((a, b) => a.brand.localeCompare(b.brand));
}

function buildAreas(referenceRows, calcRows) {
  const locationByArea = new Map();

  for (const row of calcRows) {
    const name = normalizeText(row.Area);
    const location = normalizeText(row.Location);
    if (name && location) {
      locationByArea.set(name, location);
    }
  }

  const areaNames = new Set();
  for (const row of referenceRows) {
    addUniqueValue(areaNames, row.Area);
  }

  return uniqueSorted([...areaNames]).map((name) => ({
    name,
    location: locationByArea.get(name) ?? "",
  }));
}

function buildMasterDataDocument(filePath) {
  const workbook = XLSX.readFile(filePath);
  const referenceRows = collectReferenceRows(workbook);
  const calcRows = readSheetRows(workbook, CALC_DATA_SHEET);

  if (referenceRows.length === 0) {
    throw new Error(`No rows found in ${MASTER_DATA_SHEET} or ${DROPDOWN_SHEET}`);
  }

  const financialYearMap = new Map();
  const surgeons = new Set();
  const hospitals = new Set();
  const distributors = new Set();
  const managers = new Set();
  const assistedBy = new Set();
  const brands = new Set();
  const products = new Set();
  const quarters = new Set(["Q1", "Q2", "Q3", "Q4"]);

  for (const row of referenceRows) {
    const financialYear = normalizeFinancialYear(row["Financial Year"]);
    if (financialYear) {
      financialYearMap.set(financialYear.code, financialYear);
    }

    addUniqueValue(quarters, row.Quarter);
    addUniqueValue(surgeons, row.Surgeon);
    addUniqueValue(hospitals, row.Hospital);
    addUniqueValue(distributors, row.Distributor);
    addUniqueValue(managers, row.Manager);
    addUniqueValue(assistedBy, row["Assisted By"]);
    addUniqueValue(brands, row.Brand);

    for (const column of PRODUCT_COLUMNS) {
      addUniqueValue(products, row[column]);
    }
  }

  const brandCatalog = buildBrandCatalog(referenceRows);

  return {
    key: MASTER_DATA_KEY,
    financialYears: [...financialYearMap.values()].sort((a, b) =>
      a.code.localeCompare(b.code),
    ),
    quarters: uniqueSorted([...quarters]),
    surgeryTypes: ["TKR", "THR"],
    areas: buildAreas(referenceRows, calcRows),
    surgeons: uniqueSorted([...surgeons]),
    hospitals: uniqueSorted([...hospitals]),
    distributors: uniqueSorted([...distributors]),
    managers: uniqueSorted([...managers]),
    assistedBy: uniqueSorted([...assistedBy]),
    brands: uniqueSorted([...brands]),
    products: uniqueSorted([...products]),
    productSlots: [...PRODUCT_COLUMNS],
    brandCatalog,
    source: {
      file: "master-data.xlsx",
      sheets: [MASTER_DATA_SHEET, DROPDOWN_SHEET, CALC_DATA_SHEET],
      seededAt: new Date(),
    },
  };
}

function normalizeStringArray(values, fieldName) {
  if (values === undefined) {
    return undefined;
  }

  if (!Array.isArray(values)) {
    throw new AppError(`${fieldName} must be an array`, 400);
  }

  return uniqueSorted(values.map((value) => normalizeText(value)));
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
      name: normalizeText(typeof area === "string" ? area : area?.name),
      location: normalizeText(typeof area === "string" ? "" : area?.location),
    }))
    .filter((area) => area.name)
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

    const code = normalizeText(entry?.code);
    const label = normalizeText(entry?.label);
    if (code && label) {
      map.set(code.toUpperCase(), { code: code.toUpperCase(), label });
    }
  }

  return [...map.values()].sort((a, b) => a.code.localeCompare(b.code));
}

function normalizeBrandCatalog(brandCatalog) {
  if (brandCatalog === undefined) {
    return undefined;
  }

  if (!Array.isArray(brandCatalog)) {
    throw new AppError(errorMessages.INVALID_MASTER_DATA_BRAND_CATALOG, 400);
  }

  return brandCatalog
    .map((entry) => ({
      brand: normalizeText(entry?.brand),
      products: normalizeStringArray(entry?.products ?? [], "products") ?? [],
    }))
    .filter((entry) => entry.brand)
    .sort((a, b) => a.brand.localeCompare(b.brand));
}

function sanitizeMasterDataPayload(payload = {}) {
  const next = { ...payload };

  if (next.key !== undefined) {
    next.key = normalizeText(next.key) || MASTER_DATA_KEY;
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
    "products",
    "productSlots",
  ]) {
    const values = normalizeStringArray(next[field], field);
    if (values !== undefined) {
      next[field] = values;
    }
  }

  const brandCatalog = normalizeBrandCatalog(next.brandCatalog);
  if (brandCatalog !== undefined) {
    next.brandCatalog = brandCatalog;
  }

  if (next.source !== undefined) {
    next.source = {
      file: normalizeText(next.source.file) || "master-data.xlsx",
      sheets: normalizeStringArray(next.source.sheets, "source.sheets") ?? [],
      seededAt: next.source.seededAt ? new Date(next.source.seededAt) : new Date(),
    };
  }

  return next;
}

module.exports = {
  MASTER_DATA_KEY,
  buildMasterDataDocument,
  sanitizeMasterDataPayload,
  normalizeFinancialYear,
};
