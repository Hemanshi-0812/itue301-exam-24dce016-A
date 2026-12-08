exports.notFound = (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

exports.errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors || {}).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: errors[0] || "Validation failed",
      errors
    });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    const message = field === "email" ? "Email already registered" : "Duplicate value already exists";
    return res.status(409).json({ success: false, message });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid id" });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON" });
  }

  return res.status(500).json({ success: false, message: "Internal server error" });
};
