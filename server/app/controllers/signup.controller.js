const {
  requestSignupOtpService,
  resendSignupOtpService,
  verifySignupOtpService,
} = require("../services/signup.services");
const { signAccessToken } = require("../utils/jwt.utils");
const { setAuthCookie } = require("../middlewares/auth.middleware");

async function requestSignupOtp(req, res, next) {
  try {
    const result = await requestSignupOtpService(req.body);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

async function resendSignupOtp(req, res, next) {
  try {
    const result = await resendSignupOtpService(req.body);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

async function verifySignupOtp(req, res, next) {
  try {
    const user = await verifySignupOtpService(req.body);

    const token = signAccessToken({
      userId: user.id,
      email: user.email,
      userType: user.userType,
    });

    setAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user,
      token,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  requestSignupOtp,
  resendSignupOtp,
  verifySignupOtp,
};
