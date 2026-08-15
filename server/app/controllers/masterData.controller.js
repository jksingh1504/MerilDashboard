const {
  getMasterDataService,
  requestMasterDataChangeOtpService,
  resendMasterDataChangeOtpService,
  verifyMasterDataChangeOtpService,
} = require("../services/masterData.services");

async function getMasterData(req, res, next) {
  try {
    const record = await getMasterDataService();

    return res.status(200).json({
      success: true,
      record,
    });
  } catch (error) {
    next(error);
  }
}

async function requestMasterDataChangeOtp(req, res, next) {
  try {
    const result = await requestMasterDataChangeOtpService(
      req.auth.userId,
      req.body,
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

async function resendMasterDataChangeOtp(req, res, next) {
  try {
    const result = await resendMasterDataChangeOtpService(req.auth.userId);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

async function verifyMasterDataChangeOtp(req, res, next) {
  try {
    const result = await verifyMasterDataChangeOtpService(
      req.auth.userId,
      req.body?.otp,
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMasterData,
  requestMasterDataChangeOtp,
  resendMasterDataChangeOtp,
  verifyMasterDataChangeOtp,
};
