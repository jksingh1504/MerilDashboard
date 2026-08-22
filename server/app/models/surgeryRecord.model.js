const mongoose = require("mongoose");
const { commonTransform } = require("../constants/models.constants");
const Schema = mongoose.Schema;

const SurgeryProductEntrySchema = new Schema(
  {
    value: { type: String, required: true },
  },
  { _id: false },
);

const SurgeryProductSlotSchema = new Schema(
  {
    slot: { type: String, required: true },
    entries: { type: [SurgeryProductEntrySchema], default: [] },
  },
  { _id: false },
);

const SurgeryRecordSchema = new Schema(
  {
    surgeryDate: { type: Date, required: true },
    month: { type: Date },
    quarter: { type: String, enum: ["Q1", "Q2", "Q3", "Q4"] },
    financialYear: { type: String },
    surgeon: { type: String, default: "" },
    hospital: { type: String, default: "" },
    surgeryType: { type: String, enum: ["TKR", "THR"], required: true },
    area: { type: String, required: true },
    assistedBy: { type: String },
    distributor: { type: String },
    manager: { type: String, default: "" },
    brand: { type: String },
    products: { type: [SurgeryProductSlotSchema], default: [] },
  },
  commonTransform,
);

const surgeryRecordModel = mongoose.model("surgeryRecord", SurgeryRecordSchema);

module.exports = surgeryRecordModel;
