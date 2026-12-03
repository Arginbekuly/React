
const express = require("express");

const rateLimit = require("express-rate-limit");

const {
    register,
    login,
    logout,
    getMe,
    googleLogin,
} = require("../controllers/auth.controller");

const {
    protect
} = require("../middleware/auth.middleware");

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many attempts. Please try again later."
    }
});
router.post("/register", authLimiter, register);

router.post("/login", authLimiter, login);

router.post("/logout", logout);

router.get("/me", protect, getMe);

router.post("/google", authLimiter, googleLogin);
module.exports = router;
