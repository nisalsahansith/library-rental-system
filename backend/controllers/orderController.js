
const mongoose = require("mongoose");

const Cart = require("../models/Cart");
const Book = require("../models/Book");
const RentalOrder = require("../models/RentalOrder");
const User = require("../models/User");
const sendRentalConfirmationEmail = require(
  "../utils/sendRentalConfirmationEmail"
);

// POST /api/orders/checkout
const checkout = async (req, res) => {
  const stockUpdates = [];
  let createdOrder = null;

  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate(
      "items.book"
    );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty."
      });
    }

    const orderBooks = [];
    let totalRentalFee = 0;

    // Validate the entire cart before changing stock.
    for (const item of cart.items) {
      const book = item.book;

      if (!book) {
        return res.status(400).json({
          message: "A book in your cart no longer exists."
        });
      }

      if (!book.formats.includes(item.format)) {
        return res.status(400).json({
          message: `${book.title} is not available in ${item.format} format.`
        });
      }

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          message: `Invalid quantity for ${book.title}.`
        });
      }

      if (book.availableCopies < item.quantity) {
        return res.status(400).json({
          message: `Not enough copies available for ${book.title}.`
        });
      }

      const unitFee = Number(book.rentalFee);

      if (!Number.isFinite(unitFee) || unitFee < 0) {
        return res.status(400).json({
          message: `Invalid rental fee for ${book.title}.`
        });
      }

      const lineTotal = unitFee * item.quantity;
      totalRentalFee += lineTotal;

      orderBooks.push({
        book: book._id,
        title: book.title,
        format: item.format,
        quantity: item.quantity,
        unitFee,
        lineTotal
      });
    }

    // Decrease stock using a conditional atomic update.
    for (const item of orderBooks) {
      const updatedBook = await Book.findOneAndUpdate(
        {
          _id: item.book,
          availableCopies: { $gte: item.quantity }
        },
        {
          $inc: { availableCopies: -item.quantity }
        },
        { new: true }
      );

      if (!updatedBook) {
        throw new Error(
          `Insufficient stock for "${item.title}". Please refresh your cart.`
        );
      }

      stockUpdates.push({
        bookId: item.book,
        quantity: item.quantity
      });
    }

    const rentalDate = new Date();
    const dueDate = new Date(
      rentalDate.getTime() + 14 * 24 * 60 * 60 * 1000
    );

    createdOrder = await RentalOrder.create({
      user: req.user.id,
      books: orderBooks,
      rentalDate,
      dueDate,
      totalRentalFee,
      orderDate: rentalDate,
      status: "Active"
    });

    // Clear the cart only after the order has been created.
    
    cart.items = [];
    await cart.save();

    // Send confirmation email separately.
    // Email failure must not undo a successful checkout.
    let emailSent = false;

    try {
      const user = await User.findById(req.user.id);

      if (user && user.email) {
        await sendRentalConfirmationEmail(user, createdOrder);
        emailSent = true;
      } else {
        console.warn("Confirmation email skipped: user email not found.");
      }
    } catch (emailError) {
      console.error("Rental confirmation email failed:", emailError.message);
    }

    return res.status(201).json({
      message: "Rental checkout successful.",
      emailSent,
      emailMessage: emailSent
        ? "Confirmation email sent."
        : "Order created, but confirmation email could not be sent.",
      order: createdOrder
    });
  } catch (error) {
    // Compensate for a failed checkout.
    if (createdOrder) {
      try {
        await RentalOrder.deleteOne({ _id: createdOrder._id });
      } catch (rollbackError) {
        console.error("Order rollback failed:", rollbackError);
      }
    }

    for (const update of stockUpdates.reverse()) {
      try {
        await Book.updateOne(
          { _id: update.bookId },
          { $inc: { availableCopies: update.quantity } }
        );
      } catch (rollbackError) {
        console.error("Stock rollback failed:", rollbackError);
      }
    }

    console.error("Checkout error:", error);

    return res.status(400).json({
      message: error.message || "Checkout failed."
    });
  }
};

// GET /api/orders/my-orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await RentalOrder.find({
      user: req.user.id
    })
      .populate("books.book", "title author")
      .sort({ orderDate: -1 });

    return res.status(200).json({
      count: orders.length,
      orders
    });
  } catch (error) {
    console.error("Get my orders error:", error);

    return res.status(500).json({
      message: "Failed to retrieve your orders."
    });
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid order ID."
      });
    }

    const order = await RentalOrder.findOne({
      _id: id,
      user: req.user.id
    }).populate("books.book", "title author");

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    return res.status(200).json({ order });
  } catch (error) {
    console.error("Get order details error:", error);

    return res.status(500).json({
      message: "Failed to retrieve order details."
    });
  }
};

module.exports = {
  checkout,
  getMyOrders,
  getOrderById
};
