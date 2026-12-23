
const { z } = require("zod");

// Reusable password validation
const passwordSchema = z.string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password cannot exceed 72 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number");

// Login validation
const loginSchema = z.object({
    email: z.string()
        .trim()
        .email("Please enter a valid email address")
        .toLowerCase(),

    password: z.string()
        .min(1, "Password is required")
}).strict();

// Forgot password validation
const forgotPasswordSchema = z.object({
    email: z.string()
        .trim()
        .email("Please enter a valid email address")
        .toLowerCase()
}).strict();

// Reset password validation
const resetPasswordSchema = z.object({
    password: passwordSchema
}).strict();

module.exports = {
    passwordSchema,
    loginSchema,
    forgotPasswordSchema,
    resetPasswordSchema
};
