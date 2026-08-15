const mongoose = require("mongoose");
const { commonTransform } = require("../constants/models.constants");

const ManagerSalesTargetSchema = new mongoose.Schema(
  {
    financialYear: {
      type: String,
      required: true,
      trim: true,
    },
    managerName: {
      type: String,
      required: true,
      trim: true,
    },
    target: {
      type: Number,
      required: true,
      min: 1,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      default: null,
    },
  },
  commonTransform,
);

ManagerSalesTargetSchema.index(
  { financialYear: 1, managerName: 1 },
  { unique: true },
);

const managerSalesTargetModel = mongoose.model(
  "managerSalesTarget",
  ManagerSalesTargetSchema,
);

module.exports = managerSalesTargetModel;
