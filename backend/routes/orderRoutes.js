/**
 * routes/orderRoutes.js
 */

const express = require("express");
const router = express.Router();
const {
  createOrder,
  processPayment,
  getVendorOrders,
  getCustomerOrders,
  updateStatus,
} = require("../controllers/orderController");

// POST /api/orders              → create order
router.post("/", createOrder);

// POST /api/orders/pay          → simulate payment
router.post("/pay", processPayment);

// GET  /api/orders/vendor/:vendorId  → vendor's orders
router.get("/vendor/:vendorId", getVendorOrders);

// GET  /api/orders/customer/:pnr  → customer's orders
router.get("/customer/:pnr", getCustomerOrders);

// PATCH /api/orders/:id/status  → update order status
router.patch("/:id/status", updateStatus);

module.exports = router;
