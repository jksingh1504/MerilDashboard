const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PendingChangeSchema = new Schema(
  {
    categoryId: { type: String, required: true },
    mode: { type: String, enum: ["create", "delete"], default: "create" },
    next: { type: Schema.Types.Mixed, required: true },
  },
  { _id: false },
);

const MasterDataOtpSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      unique: true,
      index: true,
    },
    email: { type: String, required: true, lowercase: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    pendingChange: { type: PendingChangeSchema, required: true },
  },
  {
    timestamps: true,
  },
);

MasterDataOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const masterDataOtpModel = mongoose.model("masterDataOtp", MasterDataOtpSchema);

module.exports = masterDataOtpModel;
