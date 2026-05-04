/**
 * routes/pnrRoutes.js
 * All routes related to PNR lookup and journey details.
 */

const express = require("express");
const router = express.Router();
const { validatePnr } = require("../controllers/pnrController");

/**
 * POST /api/v1/pnr/validate
 * Body: { pnr: "1234567890" }
 * Returns mock journey data for the given PNR.
 */
router.post("/validate", validatePnr);

module.exports = router;