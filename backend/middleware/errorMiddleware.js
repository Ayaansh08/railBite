// middleware/errorMiddleware.js
// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";

  console.error(`[${status}] ${req.method} ${req.originalUrl} - ${message}`);

  res.status(status).json({
    success: false,
    error: message,
  });
};

module.exports = errorMiddleware;