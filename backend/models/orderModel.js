/**
 * models/orderModel.js
 * In-memory order storage with CRUD helpers.
 * Orders reset when the server restarts.
 */

let orders = [];
let nextOrderNum = 1001;

/**
 * Create a new order.
 * @param {{ vendorId, vendorName, stationCode, stationName, items, totalAmount, pnr, arrivalTime }} data
 * @returns {object} the created order
 */
const createOrder = (data) => {
  const order = {
    id: `ORD-${nextOrderNum++}`,
    vendorId: data.vendorId,
    vendorName: data.vendorName,
    stationCode: data.stationCode,
    stationName: data.stationName,
    items: data.items,          // [{ name, price, qty }]
    totalAmount: data.totalAmount,
    pnr: data.pnr,
    arrivalTime: data.arrivalTime || "Unknown",
    status: "Pending Payment",
    transactionId: null,
    createdAt: new Date().toISOString(),
  };
  orders.push(order);
  return order;
};

/**
 * Find an order by its ID.
 * @param {string} orderId
 * @returns {object|null}
 */
const getOrderById = (orderId) => orders.find((o) => o.id === orderId) || null;

/**
 * Update an order's status (and optionally its transactionId).
 * @param {string} orderId
 * @param {string} status
 * @param {string} [transactionId]
 * @returns {object|null}
 */
const updateOrderStatus = (orderId, status, transactionId) => {
  const order = getOrderById(orderId);
  if (!order) return null;
  order.status = status;
  if (transactionId) order.transactionId = transactionId;
  return order;
};

/**
 * Get all orders belonging to a specific vendor.
 * @param {string} vendorId
 * @returns {object[]}
 */
const getOrdersByVendor = (vendorId) =>
  orders.filter((o) => o.vendorId === vendorId);

/**
 * Get all orders for a customer PNR.
 * @param {string} pnr
 * @returns {object[]}
 */
const getOrdersByPnr = (pnr) =>
  orders.filter((o) => o.pnr === pnr);

module.exports = {
  createOrder,
  getOrderById,
  updateOrderStatus,
  getOrdersByVendor,
  getOrdersByPnr,
};
