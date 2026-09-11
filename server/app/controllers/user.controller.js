const {
  createUserService,
  loginUserService,
  getUserByIdService,
  getCurrentUserService,
} = require("../services/user.services");
const { signAccessToken, getAuthTokenExpiry } = require("../utils/jwt.utils");
const {
  setAuthCookie,
  clearAuthCookie,
} = require("../middlewares/auth.middleware");
const { AppError } = require("../utils/AppError");
const errorMessages = require("../constants/errorMessage.constants");

async function createUser(req, res, next) {
  try {
    const user = await createUserService(req.body);
    return res.status(201).json({ success: true, user });
  } catch (error) {
    next(error);
  }
}

async function loginUser(req, res, next) {
  try {
    const rememberMe = Boolean(req.body?.rememberMe);
    const user = await loginUserService(req.body);

    const expiresIn = getAuthTokenExpiry(rememberMe);
    const token = signAccessToken(
      {
        userId: user.id,
        email: user.email,
        userType: user.userType,
      },
      { expiresIn },
    );

    setAuthCookie(res, token, { rememberMe });

    return res.status(200).json({
      success: true,
      user,
      token,
      rememberMe,
    });
  } catch (error) {
    next(error);
  }
}

async function logoutUser(req, res) {
  clearAuthCookie(res);
  return res.status(200).json({ success: true, message: "Logged out successfully" });
}

async function getCurrentUser(req, res, next) {
  try {
    const user = await getCurrentUserService(req.auth.userId);
    return res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
}

async function getUser(req, res, next) {
  try {
    if (req.auth.userId !== req.params.id) {
      throw new AppError(errorMessages.UNAUTHORIZED_USER_ACCESS, 403);
    }

    const user = await getUserByIdService(req.params.id);
    return res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  getUser,
};
