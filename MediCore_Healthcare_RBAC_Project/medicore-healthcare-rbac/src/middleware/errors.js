function notFound(req, res) { res.status(404).json({ error: "The requested resource was not found." }); }
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  console.error("Request failed:", err.message);
  res.status(err.status || 500).json({ error: err.status ? err.message : "Something went wrong. Please try again later." });
}
module.exports = { notFound, errorHandler };
