const { verifyAccessToken } = require("../utils/jwt.utils");
const { AppError } = require("../utils/AppError");
const errorMessages = require("../constants/errorMessage.constants");

const TOKEN_COOKIE_NAME = "access_token";
const REMEMBER_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function getTokenFromRequest(req) {
  if (req.cookies?.[TOKEN_COOKIE_NAME]) {
    return req.cookies[TOKEN_COOKIE_NAME];
  }

  const authHeader = req.headers.authorization;

  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }

  return null;
}

function authenticate(req, res, next) {
  try {
    const token = getTokenFromRequest(req);

    if (!token) {
      throw new AppError(errorMessages.INVALID_TOKEN, 401);
    }

    req.auth = verifyAccessToken(token);
    next();
  } catch (error) {
    next(error);
  }
}

function getCookieBaseOptions() {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  };
}

function setAuthCookie(res, token, options = {}) {
  const rememberMe = Boolean(options.rememberMe);
  const cookieOptions = {
    ...getCookieBaseOptions(),
  };

  if (rememberMe) {
    cookieOptions.maxAge = REMEMBER_MAX_AGE_MS;
  }

  res.cookie(TOKEN_COOKIE_NAME, token, cookieOptions);
}

function clearAuthCookie(res) {
  res.clearCookie(TOKEN_COOKIE_NAME, getCookieBaseOptions());
}

module.exports = {
  TOKEN_COOKIE_NAME,
  authenticate,
  setAuthCookie,
  clearAuthCookie,
};
