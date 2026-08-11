const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const SignupOtpSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    username: { type: String, required: true },
    passwordHash: { type: String, required: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  },
);

SignupOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const signupOtpModel = mongoose.model("signupOtp", SignupOtpSchema);

module.exports = signupOtpModel;
