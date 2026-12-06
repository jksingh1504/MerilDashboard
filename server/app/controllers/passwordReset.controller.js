const {
  requestPasswordResetService,
  resendPasswordResetOtpService,
  resetPasswordService,
} = require("../services/passwordReset.services");

async function requestPasswordReset(req, res, next) {
  try {
    const result = await requestPasswordResetService(req.body);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

async function resendPasswordResetOtp(req, res, next) {
  try {
    const result = await resendPasswordResetOtpService(req.body);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    const result = await resetPasswordService(req.body);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  requestPasswordReset,
  resendPasswordResetOtp,
  resetPassword,
};
