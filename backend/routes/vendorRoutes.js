/**
 * routes/vendorRoutes.js
 */

const express = require("express");
const router = express.Router();
const {
  getAllVendors,
  getVendorsByStations,
  getVendorById,
  loginVendor,
} = require("../controllers/vendorController");

// GET /api/vendors                        → all vendors
router.get("/", getAllVendors);

// GET /api/vendors/by-stations?codes=NDLS,LKO  → filtered by station
router.get("/by-stations", getVendorsByStations);

// GET /api/vendors/:id                    → single vendor + menu
router.get("/:id", getVendorById);

// POST /api/vendors/login                 → mock vendor authentication
router.post("/login", loginVendor);

module.exports = router;