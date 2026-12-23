
const express = require("express");
const { z } = require("zod");

const {
    forgotPasswordLimiter,
    resetPasswordLimiter,
    loginLimiter
} = require("../middleware/passwordResetLimiter");

const {
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");

const router = express.Router();
const validate = require("../middleware/validate");

const {
    passwordSchema,
    loginSchema,
    forgotPasswordSchema,
    resetPasswordSchema
} = require("../validators/authValidators");

// Registration validation
const registerSchema = z.object({
    name: z.string()
        .trim()
        .min(1, "Name is required")
        .max(50, "Name cannot exceed 50 characters"),

    email: z.string()
        .trim()
        .email("Please enter a valid email address")
        .toLowerCase(),

    password: passwordSchema
}).strict();

// Registration route
router.post(
    "/register",
    validate(registerSchema),
    registerUser
);

// Login route
router.post(
    "/login",
    loginLimiter,
    validate(loginSchema),
    loginUser
);

// Forgot password route
router.post(
    "/forgot-password",
    forgotPasswordLimiter,
    validate(forgotPasswordSchema),
    forgotPassword
);

// Reset password route
router.post(
    "/reset-password/:token",
    resetPasswordLimiter,
    validate(resetPasswordSchema),
    resetPassword
);

module.exports = router;
