
const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    author: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Fiction",
        "Non-Fiction",
        "Academic",
        "Comics"
      ]
    },

    formats: {
      type: [{
        type: String,
        enum: ["Hardcover", "Paperback", "E-Book"]
      }],
      required: true,
      validate: {
        validator: (formats) => formats.length > 0,
        message: "At least one format is required"
      }
    },

    availableCopies: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },

    rentalFee: {
      type: Number,
      required: true,
      min: 0
    },

    // Reference to the actual image in MongoDB GridFS
    coverImageId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },

    coverImageContentType: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

// Index for searching book titles and authors
bookSchema.index({
  title: "text",
  author: "text",
  description: "text"
});

module.exports = mongoose.model("Book", bookSchema);
