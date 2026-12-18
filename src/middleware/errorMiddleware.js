

const errorHandler = (err, req, res, next) => {
  console.error("API Error:", err);

  // Mongoose validation errors
  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      error: err.message
    });
  }

  // Invalid MongoDB ObjectId
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource ID"
    });
  }

  // Duplicate database entries
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Duplicate entry already exists"
    });
  }

  // Default server error
  return res.status(err.statusCode || 500).json({
    success: false,
    message:
      err.statusCode && err.statusCode < 500
        ? err.message
        : "Internal server error"
  });
};

module.exports = errorHandler;
