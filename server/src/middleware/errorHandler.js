export function notFoundHandler(req, res, _next) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  console.error("[Server Error]:", err);

  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid resource ID format" });
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }

  const status = err.statusCode || err.status || 500;
  res.status(status).json({
    error: err.message || "Internal server error",
  });
}