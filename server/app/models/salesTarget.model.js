const mongoose = require("mongoose");
const { commonTransform } = require("../constants/models.constants");

const SalesTargetSchema = new mongoose.Schema(
  {
    financialYear: {
      type: String,
      required: true,
      unique: true,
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

const salesTargetModel = mongoose.model("salesTarget", SalesTargetSchema);

module.exports = salesTargetModel;
