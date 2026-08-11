const crypto = require("crypto");

const OTP_EXPIRY_MS = 2 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function generateOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function hashOtp(otp) {
  const pepper = process.env.OTP_PEPPER || process.env.PASSWORD_PEPPER || "";

  return crypto
    .createHash("sha256")
    .update(`${otp}:${pepper}`)
    .digest("hex");
}

function verifyOtp(otp, otpHash) {
  if (!otp || !otpHash) {
    return false;
  }

  try {
    const candidateHash = hashOtp(String(otp).trim());

    if (candidateHash.length !== otpHash.length) {
      return false;
    }

    return crypto.timingSafeEqual(
      Buffer.from(candidateHash),
      Buffer.from(otpHash),
    );
  } catch {
    return false;
  }
}

function getOtpExpiryDate() {
  return new Date(Date.now() + OTP_EXPIRY_MS);
}

function isOtpExpired(expiresAt) {
  return !expiresAt || new Date(expiresAt).getTime() <= Date.now();
}

module.exports = {
  OTP_EXPIRY_MS,
  MAX_OTP_ATTEMPTS,
  generateOtpCode,
  hashOtp,
  verifyOtp,
  getOtpExpiryDate,
  isOtpExpired,
};
