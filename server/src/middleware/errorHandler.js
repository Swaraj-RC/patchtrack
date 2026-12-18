export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.name === "ZodError") {
    return res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Invalid request data", details: error.flatten() }
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      error: { code: "INVALID_ID", message: "Invalid ObjectId" }
    });
  }

  const status = error.status || 500;
  return res.status(status).json({
    success: false,
    error: {
      code: error.code || "INTERNAL_ERROR",
      message: status === 500 ? "Something went wrong" : error.message
    }
  });
}
