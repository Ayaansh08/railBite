/**
 * utils/errorFactory.js
 * Creates structured HTTP errors for consistent API error responses.
 */

/**
 * Creates an error object with an HTTP status code attached.
 * @param {number} status - HTTP status code (e.g. 400, 404, 500)
 * @param {string} message - Human-readable error message
 * @returns {Error}
 */
exports.createError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};