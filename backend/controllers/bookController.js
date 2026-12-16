
const mongoose = require("mongoose");
const { Readable } = require("stream");

const Book = require("../models/Book");
const getGridFSBucket = require("../config/gridfs");
const validateImage = require("../utils/validateImage");

// GET ALL BOOKS WITH SEARCH, FILTERS AND PAGINATION
const getBooks = async (req, res) => {
  try {
    const {
      search,
      category,
      format,
      availability,
      page = 1,
      limit = 10
    } = req.query;

    const filter = {};

    // Search title, author and description
    if (search && search.trim()) {
      filter.$text = {
        $search: search.trim()
      };
    }

    // Category filter
    if (category) {
      const validCategories = [
        "Fiction",
        "Non-Fiction",
        "Academic",
        "Comics"
      ];

      if (!validCategories.includes(category)) {
        return res.status(400).json({
          message: "Invalid category"
        });
      }

      filter.category = category;
    }

    // Format filter
    if (format) {
      const validFormats = [
        "Hardcover",
        "Paperback",
        "E-Book"
      ];

      if (!validFormats.includes(format)) {
        return res.status(400).json({
          message: "Invalid format"
        });
      }

      filter.formats = format;
    }

    // Availability filter
    if (availability === "available") {
      filter.availableCopies = { $gt: 0 };
    } else if (availability && availability !== "all") {
      return res.status(400).json({
        message: "Invalid availability filter"
      });
    }

    // Pagination
    const currentPage = Math.max(
      1,
      parseInt(page, 10) || 1
    );

    const requestedLimit = parseInt(limit, 10) || 10;

    const pageLimit = Math.min(
      50,
      Math.max(1, requestedLimit)
    );

    const skip = (currentPage - 1) * pageLimit;

    const [books, totalBooks] = await Promise.all([
      Book.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),

      Book.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      count: books.length,
      totalBooks,
      currentPage,
      totalPages: Math.ceil(totalBooks / pageLimit),
      books
    });

  } catch (error) {
    console.error("Get books error:", error);

    return res.status(500).json({
      message: "Unable to fetch books"
    });
  }
};


// GET SINGLE BOOK BY ID
const getBookById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid book ID"
      });
    }

    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    return res.status(200).json({
      success: true,
      book
    });

  } catch (error) {
    console.error("Get book error:", error);

    return res.status(500).json({
      message: "Unable to fetch book details"
    });
  }
};


// UPLOAD BOOK COVER TO GRIDFS
const uploadBookCover = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid book ID"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please select a cover image"
      });
    }

    // Validate actual image content
    const actualType = validateImage(req.file.buffer);

    if (!actualType) {
      return res.status(400).json({
        message: "Invalid image file. Use JPG, PNG or WEBP."
      });
    }

    // Check the book exists
    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    const bucket = getGridFSBucket();

    // Upload image with MIME type metadata
    const uploadStream = bucket.openUploadStream(
      `book-${id}-${Date.now()}`,
      {
        metadata: {
          bookId: book._id,
          contentType: actualType
        }
      }
    );

    const uploadPromise = new Promise((resolve, reject) => {
      uploadStream.once("finish", resolve);
      uploadStream.once("error", reject);

      Readable.from([req.file.buffer]).pipe(uploadStream);
    });

    await uploadPromise;

    // Keep the previous image ID
    const oldImageId = book.coverImageId;

    // Update book document
    book.coverImageId = uploadStream.id;
    book.coverImageContentType = actualType;

    await book.save();

    // Delete previous image after successful update
    if (oldImageId) {
      try {
        await bucket.delete(oldImageId);
      } catch (error) {
        console.error(
          "Old image deletion failed:",
          error.message
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Book cover uploaded successfully",
      book
    });

  } catch (error) {
    console.error("Image upload error:", error);

    return res.status(500).json({
      message: "Failed to upload book cover"
    });
  }
};


// GET BOOK COVER FROM GRIDFS
const getBookCover = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid book ID"
      });
    }

    const book = await Book.findById(id);

    if (!book || !book.coverImageId) {
      return res.status(404).json({
        message: "Book cover not found"
      });
    }

    const bucket = getGridFSBucket();

    // Find GridFS file metadata
    const files = await bucket.find({
      _id: book.coverImageId
    }).toArray();

    if (!files.length) {
      return res.status(404).json({
        message: "Image file not found"
      });
    }

    const file = files[0];

    // Prefer MIME type saved in the Book document,
    // then GridFS metadata, then a safe default.
    const contentType =
      book.coverImageContentType ||
      file.metadata?.contentType ||
      file.contentType ||
      "image/png";

    // Tell browser to display the image inline
    res.set({
      "Content-Type": contentType,
      "Content-Disposition": "inline",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff"
    });

    const downloadStream = bucket.openDownloadStream(
      book.coverImageId
    );

    downloadStream.on("error", (error) => {
      console.error("Image download error:", error);

      if (!res.headersSent) {
        res.status(404).json({
          message: "Unable to read book cover"
        });
      } else {
        res.destroy(error);
      }
    });

    downloadStream.pipe(res);

  } catch (error) {
    console.error("Get cover error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        message: "Unable to retrieve book cover"
      });
    }
  }
};


// DELETE BOOK COVER FROM GRIDFS
const deleteBookCover = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid book ID"
      });
    }

    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    if (!book.coverImageId) {
      return res.status(404).json({
        message: "No cover image exists"
      });
    }

    const bucket = getGridFSBucket();

    const imageId = book.coverImageId;

    // Clear book references
    book.coverImageId = null;
    book.coverImageContentType = null;

    await book.save();

    // Delete image from GridFS
    await bucket.delete(imageId);

    return res.status(200).json({
      success: true,
      message: "Book cover deleted successfully"
    });

  } catch (error) {
    console.error("Delete cover error:", error);

    return res.status(500).json({
      message: "Unable to delete book cover"
    });
  }
};


module.exports = {
  getBooks,
  getBookById,
  uploadBookCover,
  getBookCover,
  deleteBookCover
};
