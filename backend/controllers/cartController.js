const GuestCart = require("../models/GuestCart");
const mongoose = require("mongoose");

const Cart = require("../models/Cart");
const Book = require("../models/Book");

// GET LOGGED-IN USER'S CART
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({
      user: req.user.id
    }).populate("items.book");

    if (!cart) {
      cart = await Cart.create({
        user: req.user.id,
        items: []
      });

      cart = await Cart.findById(cart._id)
        .populate("items.book");
    }

    return res.status(200).json({
      success: true,
      cart
    });

  } catch (error) {
    console.error("Get cart error:", error);

    return res.status(500).json({
      message: "Unable to retrieve cart"
    });
  }
};


// ADD BOOK TO CART
const addToCart = async (req, res) => {
  try {
    const { bookId, format, quantity = 1 } = req.body;

    // Validate book ID
    if (!mongoose.isValidObjectId(bookId)) {
      return res.status(400).json({
        message: "Invalid book ID"
      });
    }

    // Validate quantity
    if (
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        message: "Quantity must be a positive integer"
      });
    }

    // Find book
    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    // Validate selected format
    if (!book.formats.includes(format)) {
      return res.status(400).json({
        message: "Selected book format is not available"
      });
    }

    // Validate stock
    if (book.availableCopies < 1) {
      return res.status(400).json({
        message: "This book is currently unavailable"
      });
    }

    let cart = await Cart.findOne({
      user: req.user.id
    });

    if (!cart) {
      cart = new Cart({
        user: req.user.id,
        items: []
      });
    }

    // Find existing item with same book and format
    const existingItem = cart.items.find(
      (item) =>
        item.book.toString() === bookId &&
        item.format === format
    );

    if (existingItem) {
      const newQuantity =
        existingItem.quantity + quantity;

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

    await cart.save();

    cart = await Cart.findById(cart._id)
      .populate("items.book");

    return res.status(200).json({
      success: true,
      message: "Book added to cart successfully",
      cart
    });

  } catch (error) {
    console.error("Add to cart error:", error);

    return res.status(500).json({
      message: "Unable to add book to cart"
    });
  }
};


// UPDATE CART ITEM QUANTITY
const updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({
        message: "Invalid cart item ID"
      });
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        message: "Quantity must be a positive integer"
      });
    }

    const cart = await Cart.findOne({
      user: req.user.id
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found"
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

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate("items.book");

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated",
      cart: updatedCart
    });

  } catch (error) {
    console.error("Update cart error:", error);

    return res.status(500).json({
      message: "Unable to update cart item"
    });
  }
};


// REMOVE ONE ITEM FROM CART
const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({
        message: "Invalid cart item ID"
      });
    }

    const cart = await Cart.findOne({
      user: req.user.id
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found"
      });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found"
      });
    }

    item.deleteOne();

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate("items.book");

    return res.status(200).json({
      success: true,
      message: "Item removed from cart",
      cart: updatedCart
    });

  } catch (error) {
    console.error("Remove cart item error:", error);

    return res.status(500).json({
      message: "Unable to remove cart item"
    });
  }
};


// CLEAR ENTIRE CART
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user.id
    });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is already empty"
      });
    }

    cart.items = [];

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      cart
    });

  } catch (error) {
    console.error("Clear cart error:", error);

    return res.status(500).json({
      message: "Unable to clear cart"
    });
  }
};


// MERGE GUEST CART INTO LOGGED-IN USER CART
const mergeGuestCart = async (req, res) => {
  try {
    const { guestId } = req.body;

    // Validate guest ID
    if (
      typeof guestId !== "string" ||
      !/^[a-zA-Z0-9_-]{16,128}$/.test(guestId)
    ) {
      return res.status(400).json({
        message: "Invalid guest ID"
      });
    }

    // Find active guest cart
    const guestCart = await GuestCart.findOne({
      guestId,
      expiresAt: { $gt: new Date() }
    });

    // No guest cart to merge
    if (!guestCart || guestCart.items.length === 0) {
      const userCart = await Cart.findOne({
        user: req.user.id
      }).populate("items.book");

      return res.status(200).json({
        success: true,
        message: "No guest cart items to merge",
        cart: userCart || { items: [] }
      });
    }

    // Prepare and validate guest items
    const guestItems = [];

    for (const item of guestCart.items) {
      const book = await Book.findById(item.book);

      if (!book) {
        return res.status(400).json({
          message: "A book in the guest cart no longer exists"
        });
      }

      if (!book.formats.includes(item.format)) {
        return res.status(400).json({
          message: `Format ${item.format} is no longer available for ${book.title}`
        });
      }

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          message: "Guest cart contains an invalid quantity"
        });
      }

      guestItems.push({
        book,
        format: item.format,
        quantity: item.quantity
      });
    }

    // Find or prepare authenticated cart
    let userCart = await Cart.findOne({
      user: req.user.id
    });

    if (!userCart) {
      userCart = new Cart({
        user: req.user.id,
        items: []
      });
    }

    // Calculate the final quantities before modifying the cart.
    // This also handles duplicate book/format combinations.
    const quantityMap = new Map();

    for (const item of userCart.items) {
      const key = `${item.book.toString()}_${item.format}`;

      quantityMap.set(
        key,
        (quantityMap.get(key) || 0) + item.quantity
      );
    }

    for (const item of guestItems) {
      const key = `${item.book._id.toString()}_${item.format}`;

      quantityMap.set(
        key,
        (quantityMap.get(key) || 0) + item.quantity
      );
    }

    // Validate final quantities against current stock
    for (const [key, totalQuantity] of quantityMap) {
      const bookId = key.split("_")[0];

      const book = guestItems.find(
        item => item.book._id.toString() === bookId
      )?.book || await Book.findById(bookId);

      if (!book) {
        return res.status(400).json({
          message: "A book in the cart could not be found"
        });
      }

      if (totalQuantity > book.availableCopies) {
        return res.status(400).json({
          message: `Only ${book.availableCopies} copies of ${book.title} are available`
        });
      }
    }

    // Merge guest items into authenticated cart
    for (const guestItem of guestItems) {
      const existingItem = userCart.items.find(
        item =>
          item.book.toString() === guestItem.book._id.toString() &&
          item.format === guestItem.format
      );

      if (existingItem) {
        existingItem.quantity += guestItem.quantity;
      } else {
        userCart.items.push({
          book: guestItem.book._id,
          format: guestItem.format,
          quantity: guestItem.quantity
        });
      }
    }

    // Save authenticated cart first
    await userCart.save();

    // Clear guest cart only after successful user-cart save
    await GuestCart.deleteOne({
      _id: guestCart._id
    });

    const updatedCart = await Cart.findById(userCart._id)
      .populate("items.book");

    return res.status(200).json({
      success: true,
      message: "Guest cart merged successfully",
      cart: updatedCart
    });

  } catch (error) {
    console.error("Merge guest cart error:", error);

    return res.status(500).json({
      message: "Unable to merge guest cart"
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeGuestCart
};
