const path = require("path");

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
const { buildMasterDataDocument } = require("./app/utils/masterData.utils");

const XLSX_FILE = path.join(__dirname, "master-data.xlsx");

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
  console.log(`  products: ${record.products.length}`);
  console.log(`  brandCatalog: ${record.brandCatalog.length}`);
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
