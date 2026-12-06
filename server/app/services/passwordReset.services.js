const userModel = require("../models/users.model");
const passwordResetOtpModel = require("../models/passwordResetOtp.model");
const { hashPassword } = require("../utils/password.utils");
const { sendPasswordResetOtpEmail } = require("../utils/mail.utils");
const {
  OTP_EXPIRY_MS,
  MAX_OTP_ATTEMPTS,
  generateOtpCode,
  hashOtp,
  verifyOtp,
  getOtpExpiryDate,
  isOtpExpired,
} = require("../utils/otp.utils");
const { AppError } = require("../utils/AppError");
const errorMessages = require("../constants/errorMessage.constants");

function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

function assertValidEmail(email) {
  if (!email) {
    throw new AppError(errorMessages.MISSING_SIGNUP_EMAIL, 400);
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    throw new AppError(errorMessages.INVALID_EMAIL, 400);
  }
}

function genericSentResponse(email) {
  return {
    email,
    expiresInSeconds: OTP_EXPIRY_MS / 1000,
    message: errorMessages.PASSWORD_RESET_SENT,
  };
}

async function issueResetCode(user) {
  const otp = generateOtpCode();

  await passwordResetOtpModel.findOneAndUpdate(
    { email: user.email },
    {
      email: user.email,
      otpHash: hashOtp(otp),
      expiresAt: getOtpExpiryDate(),
      attempts: 0,
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  await sendPasswordResetOtpEmail({
    email: user.email,
    otp,
    username: user.username,
  });
}

async function requestPasswordReset(payload) {
  const email = normalizeEmail(payload?.email);
  assertValidEmail(email);

  const user = await userModel.findOne({ email });

  if (!user) {
    return genericSentResponse(email);
  }

  await issueResetCode(user);
  return genericSentResponse(email);
}

async function resendPasswordResetOtp(payload) {
  const email = normalizeEmail(payload?.email);
  assertValidEmail(email);

  const user = await userModel.findOne({ email });

  if (!user) {
    return genericSentResponse(email);
  }

  await issueResetCode(user);
  return {
    email,
    expiresInSeconds: OTP_EXPIRY_MS / 1000,
    message: errorMessages.OTP_RESENT,
  };
}

async function resetPassword(payload) {
  const email = normalizeEmail(payload?.email);
  const otp = String(payload?.otp ?? "").trim();
  const password = String(payload?.password ?? "");

  assertValidEmail(email);

  if (!otp) {
    throw new AppError(errorMessages.MISSING_OTP_FIELDS, 400);
  }

  if (!/^\d{6}$/.test(otp)) {
    throw new AppError(errorMessages.INVALID_OTP_FORMAT, 400);
  }

  if (password.length < 6) {
    throw new AppError(errorMessages.INVALID_PASSWORD, 400);
  }

  const user = await userModel.findOne({ email });
  const resetSession = await passwordResetOtpModel.findOne({ email });

  if (!user || !resetSession) {
    throw new AppError(errorMessages.PASSWORD_RESET_SESSION_NOT_FOUND, 400);
  }

  if (isOtpExpired(resetSession.expiresAt)) {
    await passwordResetOtpModel.deleteOne({ email });
    throw new AppError(errorMessages.OTP_EXPIRED, 400);
  }

  if (resetSession.attempts >= MAX_OTP_ATTEMPTS) {
    await passwordResetOtpModel.deleteOne({ email });
    throw new AppError(errorMessages.OTP_RESET_ATTEMPTS_EXCEEDED, 429);
  }

  if (!verifyOtp(otp, resetSession.otpHash)) {
    resetSession.attempts += 1;
    await resetSession.save();
    throw new AppError(errorMessages.INVALID_OTP, 400);
  }

  user.password = await hashPassword(password);
  await user.save();
  await passwordResetOtpModel.deleteOne({ email });

  return {
    email,
    message: errorMessages.PASSWORD_RESET_SUCCESS,
  };
}

module.exports = {
  requestPasswordResetService: requestPasswordReset,
  resendPasswordResetOtpService: resendPasswordResetOtp,
  resetPasswordService: resetPassword,
};
