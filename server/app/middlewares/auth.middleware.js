const { verifyAccessToken } = require("../utils/jwt.utils");
const { AppError } = require("../utils/AppError");
const errorMessages = require("../constants/errorMessage.constants");

const TOKEN_COOKIE_NAME = "access_token";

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

function setAuthCookie(res, token) {
  const isProduction = process.env.NODE_ENV === "production";

  res.cookie(TOKEN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 5 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

function clearAuthCookie(res) {
  const isProduction = process.env.NODE_ENV === "production";

  res.clearCookie(TOKEN_COOKIE_NAME, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  });
}

module.exports = {
  TOKEN_COOKIE_NAME,
  authenticate,
  setAuthCookie,
  clearAuthCookie,
};
