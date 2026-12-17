// Four-argument signature is what makes Express treat this as an error handler.
export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Malformed JSON in request body" });
  }

  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }

  console.error(err); // log internally, never expose details to the client
  res.status(500).json({ error: "Internal server error" });
}
