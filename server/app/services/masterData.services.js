const MasterData = require("../models/masterData.model");
const masterDataOtpModel = require("../models/masterDataOtp.model");
const userModel = require("../models/users.model");
const { AppError } = require("../utils/AppError");
const errorMessages = require("../constants/errorMessage.constants");
const { sendMasterDataOtpEmail } = require("../utils/mail.utils");
const {
  OTP_EXPIRY_MS,
  MAX_OTP_ATTEMPTS,
  generateOtpCode,
  hashOtp,
  verifyOtp,
  getOtpExpiryDate,
  isOtpExpired,
} = require("../utils/otp.utils");
const {
  MASTER_DATA_KEY,
  validatePendingChangePayload,
  applyPendingChange,
  getCategoryLabel,
} = require("../utils/masterData.utils");

async function getMasterDataService() {
  const record = await MasterData.findOne({ key: MASTER_DATA_KEY });

  if (!record) {
    throw new AppError(errorMessages.MASTER_DATA_NOT_FOUND, 404);
  }

  return record;
}

async function getAdminUser(userId) {
  const user = await userModel.findById(userId);

  if (!user) {
    throw new AppError(errorMessages.USER_NOT_FOUND, 404);
  }

  if (user.userType !== "admin") {
    throw new AppError(errorMessages.ADMIN_ACCESS_REQUIRED, 403);
  }

  return user;
}

async function saveOtpSession(user, pendingChange) {
  const otp = generateOtpCode();

  await masterDataOtpModel.findOneAndUpdate(
    { userId: user._id },
    {
      userId: user._id,
      email: user.email,
      otpHash: hashOtp(otp),
      expiresAt: getOtpExpiryDate(),
      attempts: 0,
      pendingChange,
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  await sendMasterDataOtpEmail({
    email: user.email,
    otp,
    username: user.username,
    categoryLabel: getCategoryLabel(pendingChange.categoryId),
  });

  return {
    email: user.email,
    expiresInSeconds: Math.floor(OTP_EXPIRY_MS / 1000),
    message: errorMessages.MASTER_DATA_OTP_SENT,
  };
}

async function requestMasterDataChangeOtpService(userId, payload) {
  const user = await getAdminUser(userId);
  await getMasterDataService();

  const pendingChange = validatePendingChangePayload(payload);

  return saveOtpSession(user, pendingChange);
}

async function resendMasterDataChangeOtpService(userId) {
  const user = await getAdminUser(userId);
  const session = await masterDataOtpModel.findOne({ userId: user._id });

  if (!session) {
    throw new AppError(errorMessages.MASTER_DATA_CHANGE_SESSION_NOT_FOUND, 404);
  }

  return saveOtpSession(user, session.pendingChange);
}

async function verifyMasterDataChangeOtpService(userId, otp) {
  const user = await getAdminUser(userId);

  if (!otp) {
    throw new AppError(errorMessages.MISSING_OTP_FIELDS, 400);
  }

  const session = await masterDataOtpModel.findOne({ userId: user._id });

  if (!session) {
    throw new AppError(errorMessages.MASTER_DATA_CHANGE_SESSION_NOT_FOUND, 404);
  }

  if (isOtpExpired(session.expiresAt)) {
    await masterDataOtpModel.deleteOne({ _id: session._id });
    throw new AppError(errorMessages.OTP_EXPIRED, 400);
  }

  if (session.attempts >= MAX_OTP_ATTEMPTS) {
    await masterDataOtpModel.deleteOne({ _id: session._id });
    throw new AppError(errorMessages.OTP_ATTEMPTS_EXCEEDED, 400);
  }

  const isValid = verifyOtp(otp, session.otpHash);

  if (!isValid) {
    session.attempts += 1;
    await session.save();

    if (session.attempts >= MAX_OTP_ATTEMPTS) {
      await masterDataOtpModel.deleteOne({ _id: session._id });
      throw new AppError(errorMessages.OTP_ATTEMPTS_EXCEEDED, 400);
    }

    throw new AppError(errorMessages.INVALID_OTP, 400);
  }

  const masterData = await getMasterDataService();
  const storedChange =
    typeof session.pendingChange?.toObject === "function"
      ? session.pendingChange.toObject()
      : session.pendingChange;
  const pendingChange = validatePendingChangePayload(storedChange);
  applyPendingChange(masterData, pendingChange);
  await masterData.save();
  await masterDataOtpModel.deleteOne({ _id: session._id });

  return {
    record: masterData,
    message: errorMessages.MASTER_DATA_UPDATED,
  };
}

module.exports = {
  getMasterDataService,
  requestMasterDataChangeOtpService,
  resendMasterDataChangeOtpService,
  verifyMasterDataChangeOtpService,
};
