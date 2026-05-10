const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

// Sign up user route
router.post("/signup", authController.signup);

// Sign in user route
router.post("/login", authController.login);

module.exports = router;