const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PasswordResetOtpSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  },
);

PasswordResetOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const passwordResetOtpModel = mongoose.model(
  "passwordResetOtp",
  PasswordResetOtpSchema,
);

module.exports = passwordResetOtpModel;
