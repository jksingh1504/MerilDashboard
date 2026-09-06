const path = require("path");
const XLSX = require("xlsx");

const envArg = process.argv.find((arg) => arg.startsWith("--env="));

if (envArg) {
  require("dotenv").config({
    path: path.resolve(__dirname, envArg.slice("--env=".length)),
  });
} else {
  require("dotenv").config();
}

const mongoose = require("mongoose");
const { connectDB } = require("./app/utils/DB_configs");
const MasterData = require("./app/models/masterData.model");

const XLSX_FILE = path.join(__dirname, "master-data.xlsx");
const MASTER_DATA_KEY = "default";
const MASTER_DATA_SHEET = "Master Data";
const DROPDOWN_SHEET = "Dropdown Lists";
const CALC_DATA_SHEET = "Calc_Data";
const PRODUCT_COLUMNS = Array.from({ length: 10 }, (_, index) => `Product ${index + 1}`);

function normalizeMasterDataText(value) {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).trim();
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

function addUniqueValue(set, value) {
  const normalized = normalizeMasterDataText(value);
  if (normalized !== "") {
    set.add(normalized);
  }
}

function splitProductCellValues(value) {
  const normalized = normalizeMasterDataText(value);
  if (!normalized || normalized === "--") {
    return [];
  }

  return normalized
    .split(/,\s*/)
    .map((part) => normalizeMasterDataText(part))
    .filter((part) => part !== "" && part !== "--");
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

function buildProducts(dropdownRows) {
  return PRODUCT_COLUMNS.map((column) => {
    const values = new Set();

    for (const row of dropdownRows) {
      for (const value of splitProductCellValues(row[column])) {
        values.add(value);
      }
    }

    return {
      slot: column,
      entries: uniqueSorted([...values]).map((value) => ({ value })),
    };
  });
}

function buildAreas(referenceRows, calcRows) {
  const locationByArea = new Map();

  for (const row of calcRows) {
    const name = normalizeMasterDataText(row.Area);
    const location = normalizeMasterDataText(row.Location);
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
  const dropdownRows = readSheetRows(workbook, DROPDOWN_SHEET);
  const calcRows = readSheetRows(workbook, CALC_DATA_SHEET);

  if (referenceRows.length === 0) {
    throw new Error(`No rows found in ${MASTER_DATA_SHEET} or ${DROPDOWN_SHEET}`);
  }

  if (dropdownRows.length === 0) {
    throw new Error(`No rows found in ${DROPDOWN_SHEET} for product slots`);
  }

  const financialYearMap = new Map();
  const surgeons = new Set();
  const hospitals = new Set();
  const distributors = new Set();
  const managers = new Set();
  const assistedBy = new Set();
  const brands = new Set();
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
  }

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
    products: buildProducts(dropdownRows),
    source: {
      file: "master-data.xlsx",
      sheets: [MASTER_DATA_SHEET, DROPDOWN_SHEET, CALC_DATA_SHEET],
      seededAt: new Date(),
    },
  };
}

async function seedMasterData() {
  const mongoUrl = process.env.MONGO_URL;

  if (!mongoUrl) {
    throw new Error("MONGO_URL is not defined in .env");
  }

  await connectDB(mongoUrl);

  const document = buildMasterDataDocument(XLSX_FILE);

  await MasterData.deleteMany({});
  const record = await MasterData.create(document);

  console.log("Imported master data singleton document:");
  console.log(`  financialYears: ${record.financialYears.length}`);
  console.log(`  areas: ${record.areas.length}`);
  console.log(`  surgeons: ${record.surgeons.length}`);
  console.log(`  hospitals: ${record.hospitals.length}`);
  console.log(`  brands: ${record.brands.length}`);
  console.log(`  products: ${record.products.length} slots`);
  for (const slot of record.products) {
    console.log(`    ${slot.slot}: ${slot.entries.length}`);
  }
  console.log(
    `  product entries: ${record.products.reduce((total, slot) => total + slot.entries.length, 0)}`,
  );
}

seedMasterData()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Master data import failed:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
