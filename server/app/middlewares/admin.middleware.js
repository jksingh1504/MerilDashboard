function requireAdmin(req, res, next) {
  if (req.auth?.userType !== "admin") {
    const { AppError } = require("../utils/AppError");
    const errorMessages = require("../constants/errorMessage.constants");
    return next(new AppError(errorMessages.ADMIN_ACCESS_REQUIRED, 403));
  }

  return next();
}

module.exports = { requireAdmin };
