
const express = require("express");

const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeGuestCart
} = require("../controllers/cartController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All cart routes require authentication
router.use(protect);

// Merge guest cart into authenticated cart
router.post("/merge-guest", mergeGuestCart);

// Get user's cart
router.get("/", getCart);

// Add book to cart
router.post("/items", addToCart);

// Update item quantity
router.patch("/items/:itemId", updateCartItem);

// Remove one item
router.delete("/items/:itemId", removeCartItem);

// Clear entire cart
router.delete("/", clearCart);

module.exports = router;
