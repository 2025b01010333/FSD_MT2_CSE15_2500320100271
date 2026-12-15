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

    // Validate quantity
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

    // Check product stock
    if (Number(quantity) > product.stock) {
      return res.status(400).json({
        message: "Insufficient product stock",
      });
    }

    // Create cart item
    const cartItem = new Cart({
      userName,
      productId,
      quantity: Number(quantity),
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

// 2. Get cart items by username (GET)
router.get("/:userName", async (req, res) => {
  try {
    const cartItems = await Cart.find({
      userName: req.params.userName,
    }).populate("productId");

    res.status(200).json({
      message: "Cart items retrieved successfully",
      cartItems,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 3. Update product quantity (PUT)
router.put("/:id", async (req, res) => {
  try {
    const { quantity } = req.body;

    // Validate quantity
    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).json({
        message: "Quantity must be greater than zero",
      });
    }

    // Find cart item
    const cartItem = await Cart.findById(req.params.id);

    if (!cartItem) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    // Check product stock
    const product = await Product.findById(cartItem.productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (Number(quantity) > product.stock) {
      return res.status(400).json({
        message: "Insufficient product stock",
      });
    }

    // Update quantity
    cartItem.quantity = Number(quantity);

    const updatedItem = await cartItem.save();

    res.status(200).json({
      message: "Cart quantity updated successfully",
      cartItem: updatedItem,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// 4. Remove item from cart (DELETE)
router.delete("/:id", async (req, res) => {
  try {
    const deletedItem = await Cart.findByIdAndDelete(req.params.id);

    if (!deletedItem) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    res.status(200).json({
      message: "Product removed from cart successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: "Invalid cart item ID",
    });
  }
});

module.exports = router;
