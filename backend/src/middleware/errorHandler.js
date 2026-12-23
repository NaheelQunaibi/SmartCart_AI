function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}
function errorHandler(err, req, res, next) {
  const status = err.statusCode || (['23505','23503'].includes(err.code) ? 409 : 500);
  const message = err.code === '23505' ? 'A record with this value already exists.' : err.code === '23503' ? 'This record is referenced by other data and cannot be deleted.' : (err.message || 'Internal server error');
  if (status >= 500) console.error(err);
  res.status(status).json({ success: false, message, ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}) });
}
module.exports = { notFound, errorHandler };
