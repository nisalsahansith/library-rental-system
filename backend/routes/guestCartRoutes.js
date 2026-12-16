
const express = require("express");

const {
  getGuestCart,
  addToGuestCart,
  updateGuestCartItem,
  removeGuestCartItem,
  clearGuestCart
} = require("../controllers/guestCartController");

const router = express.Router();

router.get("/:guestId", getGuestCart);

router.post("/:guestId/items", addToGuestCart);

router.patch("/:guestId/items/:itemId", updateGuestCartItem);

router.delete("/:guestId/items/:itemId", removeGuestCartItem);

router.delete("/:guestId", clearGuestCart);

module.exports = router;
