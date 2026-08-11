const userModel = require("../models/users.model");
const signupOtpModel = require("../models/signupOtp.model");
const { hashPassword } = require("../utils/password.utils");
const { sendSignupOtpEmail } = require("../utils/mail.utils");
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
  return String(email).trim().toLowerCase();
}

function validateSignupFields({ username, email, password }) {
  if (!username || !email || !password) {
    throw new AppError(errorMessages.MISSING_SIGNUP_FIELDS, 400);
  }

  const trimmedUsername = String(username).trim();
  const normalizedEmail = normalizeEmail(email);

  if (trimmedUsername.length < 3) {
    throw new AppError(errorMessages.INVALID_USERNAME, 400);
  }

  if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    throw new AppError(errorMessages.INVALID_EMAIL, 400);
  }

  if (String(password).length < 6) {
    throw new AppError(errorMessages.INVALID_PASSWORD, 400);
  }

  return {
    username: trimmedUsername,
    email: normalizedEmail,
    password: String(password),
  };
}

async function ensureSignupIsAvailable(username, email) {
  const [existingEmail, existingUsername] = await Promise.all([
    userModel.findOne({ email }),
    userModel.findOne({ username }),
  ]);

  if (existingEmail) {
    throw new AppError(errorMessages.EMAIL_ALREADY_REGISTERED, 409);
  }

  if (existingUsername) {
    throw new AppError(errorMessages.USERNAME_ALREADY_TAKEN, 409);
  }
}

async function requestSignupOtp(payload) {
  const { username, email, password } = validateSignupFields(payload);
  await ensureSignupIsAvailable(username, email);

  const otp = generateOtpCode();
  const passwordHash = await hashPassword(password);

  await signupOtpModel.findOneAndUpdate(
    { email },
    {
      email,
      username,
      passwordHash,
      otpHash: hashOtp(otp),
      expiresAt: getOtpExpiryDate(),
      attempts: 0,
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  await sendSignupOtpEmail({ email, otp, username });

  return {
    email,
    expiresInSeconds: OTP_EXPIRY_MS / 1000,
    message: errorMessages.OTP_SENT,
  };
}

async function resendSignupOtp(payload) {
  const email = normalizeEmail(payload.email);

  if (!email) {
    throw new AppError(errorMessages.MISSING_SIGNUP_EMAIL, 400);
  }

  const pendingSignup = await signupOtpModel.findOne({ email });

  if (!pendingSignup) {
    throw new AppError(errorMessages.SIGNUP_SESSION_NOT_FOUND, 404);
  }

  await ensureSignupIsAvailable(pendingSignup.username, email);

  const otp = generateOtpCode();

  pendingSignup.otpHash = hashOtp(otp);
  pendingSignup.expiresAt = getOtpExpiryDate();
  pendingSignup.attempts = 0;
  await pendingSignup.save();

  await sendSignupOtpEmail({
    email,
    otp,
    username: pendingSignup.username,
  });

  return {
    email,
    expiresInSeconds: OTP_EXPIRY_MS / 1000,
    message: errorMessages.OTP_RESENT,
  };
}

async function verifySignupOtp(payload) {
  const email = normalizeEmail(payload.email);
  const otp = String(payload.otp ?? "").trim();

  if (!email || !otp) {
    throw new AppError(errorMessages.MISSING_OTP_FIELDS, 400);
  }

  if (!/^\d{6}$/.test(otp)) {
    throw new AppError(errorMessages.INVALID_OTP_FORMAT, 400);
  }

  const pendingSignup = await signupOtpModel.findOne({ email });

  if (!pendingSignup) {
    throw new AppError(errorMessages.SIGNUP_SESSION_NOT_FOUND, 404);
  }

  if (isOtpExpired(pendingSignup.expiresAt)) {
    await signupOtpModel.deleteOne({ email });
    throw new AppError(errorMessages.OTP_EXPIRED, 400);
  }

  if (pendingSignup.attempts >= MAX_OTP_ATTEMPTS) {
    await signupOtpModel.deleteOne({ email });
    throw new AppError(errorMessages.OTP_ATTEMPTS_EXCEEDED, 429);
  }

  const isValidOtp = verifyOtp(otp, pendingSignup.otpHash);

  if (!isValidOtp) {
    pendingSignup.attempts += 1;
    await pendingSignup.save();
    throw new AppError(errorMessages.INVALID_OTP, 400);
  }

  await ensureSignupIsAvailable(pendingSignup.username, email);

  const newUser = new userModel({
    username: pendingSignup.username,
    email: pendingSignup.email,
    password: pendingSignup.passwordHash,
    userType: "client",
    emailVerified: true,
  });

  await newUser.save();
  await signupOtpModel.deleteOne({ email });

  return newUser;
}

module.exports = {
  requestSignupOtpService: requestSignupOtp,
  resendSignupOtpService: resendSignupOtp,
  verifySignupOtpService: verifySignupOtp,
};
