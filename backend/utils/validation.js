/**
 * utils/validation.js
 * Central validation helpers for RailBite backend.
 */

const PNR_REGEX = /^\d{10}$/;

/**
 * Validates that a PNR is exactly 10 numeric digits.
 * Trims whitespace before testing.
 * @param {string} pnr
 * @returns {boolean}
 */
exports.validatePnrFormat = (pnr) => {
  if (typeof pnr !== "string") return false;
  return PNR_REGEX.test(pnr.trim());
};

/**
 * Validates an email address (basic RFC-compliant check).
 * @param {string} email
 * @returns {boolean}
 */
exports.validateEmail = (email) => {
  if (typeof email !== "string") return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

/**
 * Validates a phone number (10-digit Indian mobile number).
 * @param {string} phone
 * @returns {boolean}
 */
exports.validatePhone = (phone) => {
  if (typeof phone !== "string") return false;
  return /^[6-9]\d{9}$/.test(phone.trim());
};

/**
 * Validates that a string is non-empty after trimming.
 * @param {string} value
 * @returns {boolean}
 */
exports.isNonEmpty = (value) => {
  return typeof value === "string" && value.trim().length > 0;
};