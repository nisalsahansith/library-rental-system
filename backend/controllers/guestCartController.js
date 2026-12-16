
const mongoose = require("mongoose");

const GuestCart = require("../models/GuestCart");
const Book = require("../models/Book");

// Validate guest ID
const validateGuestId = (guestId) => {
  return (
    typeof guestId === "string" &&
    /^[a-zA-Z0-9_-]{16,128}$/.test(guestId)
  );
};

// Get guest cart
const getGuestCart = async (req, res) => {
  try {
    const { guestId } = req.params;

    if (!validateGuestId(guestId)) {
      return res.status(400).json({
        message: "Invalid guest ID"
      });
    }

    let cart = await GuestCart.findOne({ guestId })
      .populate("items.book");

    if (!cart) {
      cart = await GuestCart.create({
        guestId,
        items: []
      });

      cart = await GuestCart.findById(cart._id)
        .populate("items.book");
    }

    return res.status(200).json({
      success: true,
      cart
    });

  } catch (error) {
    console.error("Get guest cart error:", error);

    return res.status(500).json({
      message: "Unable to retrieve guest cart"
    });
  }
};


// Add book to guest cart
const addToGuestCart = async (req, res) => {
  try {
    const { guestId } = req.params;
    const { bookId, format, quantity = 1 } = req.body;

    if (!validateGuestId(guestId)) {
      return res.status(400).json({
        message: "Invalid guest ID"
      });
    }

    if (!mongoose.isValidObjectId(bookId)) {
      return res.status(400).json({
        message: "Invalid book ID"
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a positive integer"
      });
    }

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    if (!book.formats.includes(format)) {
      return res.status(400).json({
        message: "Selected format is unavailable"
      });
    }

    if (book.availableCopies < 1) {
      return res.status(400).json({
        message: "Book is currently unavailable"
      });
    }

    let cart = await GuestCart.findOne({ guestId });

    if (!cart) {
      cart = new GuestCart({
        guestId,
        items: []
      });
    }

    const existingItem = cart.items.find(
      item =>
        item.book.toString() === bookId &&
        item.format === format
    );

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;

      if (newQuantity > book.availableCopies) {
        return res.status(400).json({
          message: `Only ${book.availableCopies} copies are available`
        });
      }

      existingItem.quantity = newQuantity;

    } else {
      if (quantity > book.availableCopies) {
        return res.status(400).json({
          message: `Only ${book.availableCopies} copies are available`
        });
      }

      cart.items.push({
        book: book._id,
        format,
        quantity
      });
    }

    // Refresh seven-day expiry on activity
    cart.expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    await cart.save();

    cart = await GuestCart.findById(cart._id)
      .populate("items.book");

    return res.status(200).json({
      success: true,
      message: "Book added to guest cart",
      cart
    });

  } catch (error) {
    console.error("Add guest cart error:", error);

    return res.status(500).json({
      message: "Unable to add book to guest cart"
    });
  }
};


// Update guest cart quantity
const updateGuestCartItem = async (req, res) => {
  try {
    const { guestId, itemId } = req.params;
    const { quantity } = req.body;

    if (!validateGuestId(guestId)) {
      return res.status(400).json({
        message: "Invalid guest ID"
      });
    }

    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({
        message: "Invalid cart item ID"
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a positive integer"
      });
    }

    const cart = await GuestCart.findOne({ guestId });

    if (!cart) {
      return res.status(404).json({
        message: "Guest cart not found"
      });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found"
      });
    }

    const book = await Book.findById(item.book);

    if (!book) {
      return res.status(404).json({
        message: "Book no longer exists"
      });
    }

    if (!book.formats.includes(item.format)) {
      return res.status(400).json({
        message: "Selected format is no longer available"
      });
    }

    if (quantity > book.availableCopies) {
      return res.status(400).json({
        message: `Only ${book.availableCopies} copies are available`
      });
    }

    item.quantity = quantity;
    cart.expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    await cart.save();

    const updatedCart = await GuestCart.findById(cart._id)
      .populate("items.book");

    return res.status(200).json({
      success: true,
      message: "Guest cart updated",
      cart: updatedCart
    });

  } catch (error) {
    console.error("Update guest cart error:", error);

    return res.status(500).json({
      message: "Unable to update guest cart"
    });
  }
};


// Remove guest cart item
const removeGuestCartItem = async (req, res) => {
  try {
    const { guestId, itemId } = req.params;

    if (!validateGuestId(guestId)) {
      return res.status(400).json({
        message: "Invalid guest ID"
      });
    }

    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({
        message: "Invalid cart item ID"
      });
    }

    const cart = await GuestCart.findOne({ guestId });

    if (!cart) {
      return res.status(404).json({
        message: "Guest cart not found"
      });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found"
      });
    }

    item.deleteOne();

    cart.expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    await cart.save();

    const updatedCart = await GuestCart.findById(cart._id)
      .populate("items.book");

    return res.status(200).json({
      success: true,
      message: "Guest cart item removed",
      cart: updatedCart
    });

  } catch (error) {
    console.error("Remove guest cart item error:", error);

    return res.status(500).json({
      message: "Unable to remove guest cart item"
    });
  }
};


// Clear guest cart
const clearGuestCart = async (req, res) => {
  try {
    const { guestId } = req.params;

    if (!validateGuestId(guestId)) {
      return res.status(400).json({
        message: "Invalid guest ID"
      });
    }

    const cart = await GuestCart.findOne({ guestId });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Guest cart is already empty"
      });
    }

    cart.items = [];
    cart.expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Guest cart cleared",
      cart
    });

  } catch (error) {
    console.error("Clear guest cart error:", error);

    return res.status(500).json({
      message: "Unable to clear guest cart"
    });
  }
};


module.exports = {
  getGuestCart,
  addToGuestCart,
  updateGuestCartItem,
  removeGuestCartItem,
  clearGuestCart
};
