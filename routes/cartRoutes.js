const express = require("express");
const router = express.Router();

const Cart = require("../models/Cart");
const Product = require("../models/Product");

// 1. Add product to cart (POST)
router.post("/", async (req, res) => {
  try {
    const { userName, productId, quantity } = req.body;

    // Check required fields
    if (!userName || !productId || quantity === undefined) {
      return res.status(400).json({
        message: "User name, product ID and quantity are required",
      });
    }

    // Check quantity
    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).json({
        message: "Quantity must be greater than zero",
      });
    }

    // Check whether product exists
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Check product availability
    if (Number(quantity) > product.stock) {
      return res.status(400).json({
        message: "Insufficient product stock",
      });
    }

    // Create cart item
    const cartItem = new Cart({
      userName,
      productId,
      quantity,
    });

    const savedItem = await cartItem.save();

    res.status(201).json({
      message: "Product added to cart successfully",
      cartItem: savedItem,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

module.exports = router;
