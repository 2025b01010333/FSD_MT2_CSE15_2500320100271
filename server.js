const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

// Middleware to read JSON data
app.use(express.json());

// MongoDB Atlas Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error);
  });

// Module 1: Product Management API
app.use("/api/products", require("./routes/productRoutes"));

// Module 2: Shopping Cart Management API
app.use("/api/cart", require("./routes/cartRoutes"));

// Module 3: Order Management
app.use("/api/orders", require("./routes/orderRoutes"));
// Default route
app.get("/", (req, res) => {
  res.send("E-Commerce API is running successfully");
});

// Server Port
const PORT = process.env.PORT || 5000;

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
