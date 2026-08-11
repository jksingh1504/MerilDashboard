const jwt = require("jsonwebtoken");
const { AppError } = require("./AppError");
const errorMessages = require("../constants/errorMessage.constants");

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "5d";

function signAccessToken(payload) {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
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
};
