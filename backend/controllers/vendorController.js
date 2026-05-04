/**
 * controllers/vendorController.js
 * Handles vendor listing and detail endpoints.
 */

const { getVendorsByStations, getAllVendors, getVendorById } = require("../models/vendorModel");
const { createError } = require("../utils/errorFactory");

/**
 * GET /api/vendors
 * Returns all vendors (no station filter).
 * Useful for admin or fallback.
 */
exports.getAllVendors = async (req, res, next) => {
  try {
    const vendors = getAllVendors();
    return res.status(200).json({
      success: true,
      count: vendors.length,
      data: vendors,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/vendors/by-stations?codes=NDLS,LKO,AGC
 * Returns vendors filtered by one or more station codes.
 * Query param `codes` is a comma-separated list of station codes.
 */
exports.getVendorsByStations = async (req, res, next) => {
  try {
    const { codes } = req.query;

    if (!codes) {
      return next(createError(400, "Query param `codes` is required. Example: ?codes=NDLS,LKO"));
    }

    const stationCodes = codes
      .split(",")
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean);

    if (stationCodes.length === 0) {
      return next(createError(400, "No valid station codes provided."));
    }

    const vendors = getVendorsByStations(stationCodes);

    return res.status(200).json({
      success: true,
      stations: stationCodes,
      count: vendors.length,
      data: vendors,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/vendors/:id
 * Returns a single vendor with full menu by ID.
 */
exports.getVendorById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vendor = getVendorById(id);

    if (!vendor) {
      return next(createError(404, `Vendor with id "${id}" not found.`));
    }

    return res.status(200).json({
      success: true,
      data: vendor,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/vendors/login
 * Mock vendor authentication.
 * Each vendor's email is `<vendorId>@railbite.com` and password is `password123`.
 */
exports.loginVendor = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(createError(400, "Email and password are required."));
    }

    // Derive vendor ID from email (e.g. "v-ndls-1@railbite.com" → "v-ndls-1")
    const vendorId = email.replace("@railbite.com", "");
    const vendor = getVendorById(vendorId);

    if (!vendor) {
      return next(createError(401, "Invalid email or password."));
    }

    if (password !== "password123") {
      return next(createError(401, "Invalid email or password."));
    }

    return res.status(200).json({
      success: true,
      data: {
        id: vendor.id,
        name: vendor.name,
        stationCode: vendor.stationCode,
        stationName: vendor.stationName,
        category: vendor.category,
      },
    });
  } catch (err) {
    next(err);
  }
};