const express = require("express");
const cors = require("cors");
const errorMiddleware = require("./middleware/errorMiddleware");

const pnrRoutes = require("./routes/pnrRoutes");
const vendorRoutes = require("./routes/vendorRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
// Login.jsx calls: POST /api/v1/pnr/validate
// pnrRoutes has:   router.post("/validate", ...)
// So mount at /api/v1/pnr  <-- this is the fix
app.use("/api/v1/pnr", pnrRoutes);

// Vendors.jsx calls: GET /api/vendors/by-stations
// vendorRoutes has: router.get("/by-stations", ...)
// So mount at /api/vendors
app.use("/api/vendors", vendorRoutes);

// Orders: create, pay, vendor orders, status updates
app.use("/api/orders", orderRoutes);

// Error handler (must be last)
app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`RailBite backend running on http://localhost:${PORT}`);
  console.log(`  POST http://localhost:${PORT}/api/v1/pnr/validate`);
  console.log(`  GET  http://localhost:${PORT}/api/vendors/by-stations?codes=NDLS,LKO`);
  console.log(`  POST http://localhost:${PORT}/api/vendors/login`);
  console.log(`  POST http://localhost:${PORT}/api/orders`);
  console.log(`  POST http://localhost:${PORT}/api/orders/pay`);
});