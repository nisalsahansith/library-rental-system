
const express = require("express");

const {
  getBooks,
  getBookById,
  uploadBookCover,
  getBookCover,
  deleteBookCover
} = require("../controllers/bookController");

const upload = require("../middleware/uploadMiddleware");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Upload cover image (authenticated user)
router.post(
  "/:id/cover",
  protect,
  upload.single("cover"),
  uploadBookCover
);

// Retrieve cover image
router.get("/:id/cover", getBookCover);

// Delete cover image (authenticated user)
router.delete("/:id/cover", protect, deleteBookCover);

// Get all books
router.get("/", getBooks);

// Get single book
router.get("/:id", getBookById);

module.exports = router;
