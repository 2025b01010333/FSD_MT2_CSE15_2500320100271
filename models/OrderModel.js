const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  // User who placed the order
  userName: {
    type: String,
    required: true,
  },

  // Array of product details
  products: [
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
      },

      quantity: {
        type: Number,
        required: true,
        min: 1,
      },

      price: {
        type: Number,
        required: true,
      },
    },
  ],

  // Total order amount
  totalAmount: {
    type: Number,
    required: true,
  },

  // Order status
  orderStatus: {
    type: String,
    default: "Placed",
  },

  // Order creation date
  orderDate: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Order", orderSchema);
