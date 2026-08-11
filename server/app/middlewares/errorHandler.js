const errorMessages = require("../constants/errorMessage.constants");

function errorHandler(err, req, res, next) {
  const isExpectedClientError =
    err.name === "AppError" && err.statusCode && err.statusCode < 500;

  if (!isExpectedClientError) {
    console.error(err);
  }

  // Handle Mongoose duplicate key error (unique field)
  switch (true) {
    case err.code === 11000:
      return res
        .status(400)
        .json({ success: false, message: errorMessages.DUPLICATE_DETAILS });

    case err.type === "entity.parse.failed":
      return res
        .status(400)
        .json({ success: false, message: errorMessages.INVALID_PAYLOAD });

    case err.name === "AppError":
      return res
        .status(err.statusCode)
        .json({ success: false, message: err.message });

    case err.name === "CastError":
      return res
        .status(400)
        .json({ success: false, message: errorMessages.INVALID_USER_ID });
    default:
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
  }
}

module.exports = errorHandler;