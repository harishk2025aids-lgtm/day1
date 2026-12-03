export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }
  if (error.status === 503) {
    console.error("Gemini is temporarily unavailable:", error.cause?.message || error.message);
    res.set("Retry-After", "2");
    return res.status(503).json({
      error: "Gemini is busy right now. Please wait a moment and try again.",
    });
  }
  console.error("Request failed:", error.message);
  return res.status(502).json({
    error: "The AI service is temporarily unavailable. Please try again shortly.",
  });
}

