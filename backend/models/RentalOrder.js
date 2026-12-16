
const mongoose = require("mongoose");

const rentedBookSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true
    },

    title: {
      type: String,
      required: true
    },

    format: {
      type: String,
      enum: ["Hardcover", "Paperback", "E-Book"],
      required: true
    },

    quantity: {
      type: Number,
      required: true,
      min: 1
    },

    unitFee: {
      type: Number,
      required: true,
      min: 0
    },

    lineTotal: {
      type: Number,
      required: true,
      min: 0
    }
  },
  { _id: false }
);

const rentalOrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    books: {
      type: [rentedBookSchema],
      required: true
    },

    rentalDate: {
      type: Date,
      default: Date.now
    },

    dueDate: {
      type: Date,
      required: true
    },

    totalRentalFee: {
      type: Number,
      required: true,
      min: 0
    },

    orderDate: {
      type: Date,
      default: Date.now
    },

    status: {
      type: String,
      enum: ["Active", "Returned", "Overdue"],
      default: "Active"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "RentalOrder",
  rentalOrderSchema
);
