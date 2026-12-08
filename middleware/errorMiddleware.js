function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: messages.join(", ") });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid value supplied" });
  }
  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
}

module.exports = { notFound, errorHandler };
