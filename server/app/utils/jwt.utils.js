const jwt = require("jsonwebtoken");
const { AppError } = require("./AppError");
const errorMessages = require("../constants/errorMessage.constants");

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_SESSION_EXPIRES_IN =
  process.env.JWT_SESSION_EXPIRES_IN || "12h";
const JWT_REMEMBER_EXPIRES_IN =
  process.env.JWT_REMEMBER_EXPIRES_IN ||
  process.env.JWT_EXPIRES_IN ||
  "30d";

function signAccessToken(payload, options = {}) {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  const expiresIn = options.expiresIn || JWT_SESSION_EXPIRES_IN;

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn,
  });
}

function getAuthTokenExpiry(rememberMe) {
  return rememberMe ? JWT_REMEMBER_EXPIRES_IN : JWT_SESSION_EXPIRES_IN;
}

function verifyAccessToken(token) {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new AppError(errorMessages.TOKEN_EXPIRED, 401);
    }

    throw new AppError(errorMessages.INVALID_TOKEN, 401);
  }
}

module.exports = {
  signAccessToken,
  verifyAccessToken,
  getAuthTokenExpiry,
  JWT_SESSION_EXPIRES_IN,
  JWT_REMEMBER_EXPIRES_IN,
};
