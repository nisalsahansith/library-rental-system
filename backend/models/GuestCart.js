
const mongoose = require("mongoose");

const guestCartSchema = new mongoose.Schema(
  {
    guestId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },

    items: [
      {
        book: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Book",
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
        }
      }
    ],

    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
      ),
      index: { expires: 0 }
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("GuestCart", guestCartSchema);
