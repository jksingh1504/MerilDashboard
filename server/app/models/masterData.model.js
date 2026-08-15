const mongoose = require("mongoose");
const { commonTransform } = require("../constants/models.constants");

const AreaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, default: "" },
  },
  { _id: false },
);

const FinancialYearSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    label: { type: String, required: true },
  },
  { _id: false },
);

const BrandCatalogSchema = new mongoose.Schema(
  {
    brand: { type: String, required: true },
    products: [{ type: String }],
  },
  { _id: false },
);

const MasterDataSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    financialYears: { type: [FinancialYearSchema], default: [] },
    quarters: { type: [String], default: ["Q1", "Q2", "Q3", "Q4"] },
    surgeryTypes: { type: [String], default: ["TKR", "THR"] },
    areas: { type: [AreaSchema], default: [] },
    surgeons: { type: [String], default: [] },
    hospitals: { type: [String], default: [] },
    distributors: { type: [String], default: [] },
    managers: { type: [String], default: [] },
    assistedBy: { type: [String], default: [] },
    brands: { type: [String], default: [] },
    products: { type: [String], default: [] },
    productSlots: { type: [String], default: [] },
    brandCatalog: { type: [BrandCatalogSchema], default: [] },
    source: {
      file: { type: String, default: "master-data.xlsx" },
      sheets: { type: [String], default: [] },
      seededAt: { type: Date },
    },
  },
  commonTransform,
);

const masterDataModel = mongoose.model("masterData", MasterDataSchema);

module.exports = masterDataModel;
