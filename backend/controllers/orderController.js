/**
 * controllers/orderController.js
 * Handles order creation, fake payment processing,
 * vendor order listing, and status updates.
 */

const {
  createOrder,
  getOrderById,
  updateOrderStatus,
  getOrdersByVendor,
  getOrdersByPnr,
} = require("../models/orderModel");
const { createError } = require("../utils/errorFactory");

// Valid status transitions for vendor actions
const VALID_TRANSITIONS = {
  Paid: ["Accepted", "Rejected"],
  Accepted: ["Preparing"],
  Preparing: ["Out for Delivery"],
  "Out for Delivery": ["Delivered"],
};

/**
 * POST /api/orders
 * Create a new order with status "Pending Payment".
 */
exports.createOrder = async (req, res, next) => {
  try {
    const { vendorId, vendorName, stationCode, stationName, items, totalAmount, pnr, arrivalTime } = req.body;

    if (!vendorId || !items || !Array.isArray(items) || items.length === 0 || !totalAmount || !pnr) {
      return next(createError(400, "Missing required fields: vendorId, items, totalAmount, pnr"));
    }

    const order = createOrder({ vendorId, vendorName, stationCode, stationName, items, totalAmount, pnr, arrivalTime });

    return res.status(201).json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/orders/pay
 * Simulate payment processing.
 * Randomly succeeds (80%) or fails (20%).
 */
exports.processPayment = async (req, res, next) => {
  try {
    const { orderId, amount } = req.body;

    if (!orderId || !amount) {
      return next(createError(400, "Missing required fields: orderId, amount"));
    }

    const order = getOrderById(orderId);
    if (!order) {
      return next(createError(404, `Order "${orderId}" not found.`));
    }

    if (order.status !== "Pending Payment") {
      return next(createError(400, `Order is already "${order.status}", cannot process payment.`));
    }

    // Simulate processing delay (handled on frontend too, but keep API honest)
    const success = Math.random() < 0.8;
    const transactionId = `TXN${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    if (success) {
      updateOrderStatus(orderId, "Paid", transactionId);
    } else {
      updateOrderStatus(orderId, "Failed", transactionId);
    }

    return res.status(200).json({
      success,
      transactionId,
      orderId,
      status: success ? "Paid" : "Failed",
      message: success ? "Payment successful!" : "Payment failed. Please try again.",
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders/vendor/:vendorId
 * Get all orders for a specific vendor.
 */
exports.getVendorOrders = async (req, res, next) => {
  try {
    const { vendorId } = req.params;
    const orders = getOrdersByVendor(vendorId);

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders/customer/:pnr
 * Get all orders for a customer PNR.
 */
exports.getCustomerOrders = async (req, res, next) => {
  try {
    const { pnr } = req.params;
    const orders = getOrdersByPnr(pnr);

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/orders/:id/status
 * Update order status (vendor actions: Accept, Reject, Preparing, etc.)
 */
exports.updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return next(createError(400, "Missing required field: status"));
    }

    const order = getOrderById(id);
    if (!order) {
      return next(createError(404, `Order "${id}" not found.`));
    }

    const allowed = VALID_TRANSITIONS[order.status];
    if (!allowed || !allowed.includes(status)) {
      return next(
        createError(400, `Cannot transition from "${order.status}" to "${status}".`)
      );
    }

    updateOrderStatus(id, status);

    return res.status(200).json({
      success: true,
      data: getOrderById(id),
    });
  } catch (err) {
    next(err);
  }
};
