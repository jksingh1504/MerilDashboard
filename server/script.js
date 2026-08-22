const path = require("path");

const envArg = process.argv.find((arg) => arg.startsWith("--env="));

if (envArg) {
  require("dotenv").config({
    path: path.resolve(__dirname, envArg.slice("--env=".length)),
  });
} else {
  require("dotenv").config();
}
const XLSX = require("xlsx");
const mongoose = require("mongoose");
const { connectDB } = require("./app/utils/DB_configs");
const { istCalendarDate } = require("./app/utils/istDate.utils");
const SurgeryRecord = require("./app/models/surgeryRecord.model");

const XLSX_FILE = path.join(__dirname, "meril-master.xlsx");
const PRODUCT_COLUMNS = Array.from({ length: 10 }, (_, i) => `Product ${i + 1}`);

function normalize(value) {
  if (value === null || value === undefined) return "";
  const text = String(value).trim();
  return text === "--" ? "" : text;
}

function excelSerialToDate(serial) {
  if (!serial && serial !== 0) return null;
  const parsed = XLSX.SSF.parse_date_code(Number(serial));
  if (!parsed) return null;
  return istCalendarDate(parsed.y, parsed.m, parsed.d);
}

function splitProductCellValues(value) {
  const normalized = normalize(value);
  if (!normalized) {
    return [];
  }

  return normalized
    .split(/,\s*/)
    .map((part) => normalize(part))
    .filter(Boolean);
}

function buildProductsFromRow(row) {
  return PRODUCT_COLUMNS.flatMap((column) => {
    const values = splitProductCellValues(row[column]);
    if (values.length === 0) {
      return [];
    }

    return [
      {
        slot: column,
        entries: values.map((value) => ({ value })),
      },
    ];
  });
}

function mapRow(row) {
  const tkr = Number(row.TKR) || 0;
  const thr = Number(row.THR) || 0;
  const surgeryType = tkr > 0 ? "TKR" : thr > 0 ? "THR" : null;

  return {
    surgeryDate: excelSerialToDate(row["Surgery Date"]),
    month: excelSerialToDate(row.Month),
    quarter: normalize(row.Quarter),
    financialYear: normalize(row["Financial Year"]),
    surgeon: normalize(row.Surgeon),
    hospital: normalize(row.Hospital),
    surgeryType,
    area: normalize(row.Area),
    assistedBy: normalize(row["Assisted By"]),
    distributor: normalize(row.Distributor),
    manager: normalize(row.Manager),
    brand: normalize(row.Brand),
    products: buildProductsFromRow(row),
  };
}

function readSurgeryRecords() {
  const workbook = XLSX.readFile(XLSX_FILE);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

  return rows
    .map(mapRow)
    .filter((record) => record.surgeryDate && record.area && record.surgeryType);
}

async function seedSurgeryRecords() {
  const mongoUrl = process.env.MONGO_URL;

  if (!mongoUrl) {
    throw new Error("MONGO_URL is not defined in .env");
  }

  await connectDB(mongoUrl);

  const records = readSurgeryRecords();

  if (records.length === 0) {
    throw new Error("No valid surgery records found in meril-master.xlsx");
  }

  await SurgeryRecord.deleteMany({});
  const inserted = await SurgeryRecord.insertMany(records);

  const productSlotCount = inserted.reduce(
    (total, record) => total + record.products.length,
    0,
  );

  console.log(`Imported ${inserted.length} surgery records into meril database.`);
  console.log(`  product slots stored: ${productSlotCount}`);
}

seedSurgeryRecords()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Import failed:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
