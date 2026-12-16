
const express = require("express");

const {
  getProfile
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/users/me
router.get("/me", protect, getProfile);

module.exports = router;
