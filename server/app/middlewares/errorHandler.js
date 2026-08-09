const errorMessages = require("../constants/errorMessage.constants");

function errorHandler(err, req, res, next) {
  console.error(err); // log for debugging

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
    default:
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
  }
}

module.exports = errorHandler;