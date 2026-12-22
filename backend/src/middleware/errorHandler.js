export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ message: "Uploaded file is too large" });
  }
  if (err.code === "LIMIT_UNEXPECTED_FILE") {
    return res.status(400).json({ message: "Unexpected file upload field" });
  }
  if (err.code === "23505") {
    return res.status(409).json({ message: "Record already exists" });
  }

  const status = err.status || 500;
  if (status >= 500) {
    console.error(err);
  }
  res.status(status).json({
    message: status < 500 ? err.message : "Something went wrong on the server",
  });
}
