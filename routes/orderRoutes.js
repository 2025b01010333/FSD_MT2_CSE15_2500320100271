const express = require("express");
const router = express.Router();

const Order = require("../models/OrderModel");
const Product = require("../models/Product");

// 1. Place a new order (POST)
router.post("/", async (req, res) => {
  try {
    const { userName, products } = req.body;

    // Check required fields
    if (!userName || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        message: "User name and products are required",
      });
    }

    let totalAmount = 0;
    const orderProducts = [];

    // Check product availability
    for (const item of products) {
      if (
        !item.productId ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) <= 0
      ) {
        return res.status(400).json({
          message: "Valid product ID and quantity are required",
        });
      }

      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          message: "Product not found",
        });
      }

      if (Number(item.quantity) > product.stock) {
        return res.status(400).json({
          message: "Insufficient product stock",
        });
      }

      const quantity = Number(item.quantity);

      // Calculate total amount
      totalAmount += product.price * quantity;

      orderProducts.push({
        productId: product._id,
        quantity: quantity,
        price: product.price,
      });
    }

    // Create new order
    const order = new Order({
      userName: userName,
      products: orderProducts,
      totalAmount: totalAmount,
      orderStatus: "Placed",
    });

    const savedOrder = await order.save();

    // Reduce product stock
    for (const item of orderProducts) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity },
      });
    }

    res.status(201).json({
      message: "Order placed successfully",
      order: savedOrder,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 2. Get all orders (GET)
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find().populate("products.productId");

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 3. Get order by ID (GET)
router.get("/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "products.productId",
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(400).json({
      message: "Invalid order ID",
    });
  }
});

// 4. Update order status (PUT)
router.put("/:id/status", async (req, res) => {
  try {
    const { orderStatus } = req.body;

    // Allow Shipped or Delivered status
    const allowedStatuses = ["Shipped", "Delivered"];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        message: "Status must be Shipped or Delivered",
      });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: orderStatus },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedOrder) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({
      message: "Order status updated successfully",
      order: updatedOrder,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

module.exports = router;
