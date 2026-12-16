
const express = require("express");

const {
  registerUser,
  loginUser
} = require("../controllers/authController");

const router = express.Router();

const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many authentication attempts. Try again later."
  }
});

// POST /api/auth/register
router.post("/register", authLimiter, registerUser);

// POST /api/auth/login
router.post("/login", authLimiter, loginUser);

module.exports = router;
