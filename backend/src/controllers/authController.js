
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const crypto = require("crypto");
const sendEmail = require("../services/emailService");

// Register a new user
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        throw new AppError("Email already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name,
        email: normalizedEmail,
        password: hashedPassword
    });

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
            id: user._id,
            name: user.name,
            email: user.email
        }
    });
});

// Login an existing user
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    // Find user and explicitly include password hash
    const user = await User.findOne({
        email: normalizedEmail
    }).select("+password");

    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }

    // Compare entered password with stored hash
    const isPasswordCorrect = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordCorrect) {
        throw new AppError("Invalid email or password", 401);
    }
    // Prevent suspended accounts from logging in
if (!user.isActive) {
    throw new AppError(
        "Your account has been suspended. Contact support.",
        403
    );
}

    // Generate JWT
    const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    res.status(200).json({
        success: true,
        message: "Login successful",
        token,
        data: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive
        }
    });
});


const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({ email });

    // Generic response prevents email enumeration
    const message =
        "If an account exists with this email, a password reset link has been sent.";

    if (!user) {
        return res.status(200).json({
            success: true,
            message
        });
    }

    // Validate frontend URL configuration
    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
        throw new AppError(
            "Password reset service is temporarily unavailable",
            500
        );
    }

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token before storing it
    const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    user.resetPasswordToken = hashedToken;

    // Token expires after 15 minutes
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    // Build reset URL
    const cleanFrontendUrl = frontendUrl.replace(/\/$/, "");

    const resetUrl =
        `${cleanFrontendUrl}/reset-password/${resetToken}`;

    // Escape HTML special characters in user name
    const safeName = String(user.name).replace(
        /[&<>"']/g,
        (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]
    );

    try {
        // Send password reset email
        await sendEmail({
            to: user.email,
            subject: "TaskFlow - Password Reset",
            html: `
                <h2>Password Reset Request</h2>

                <p>Hello ${safeName},</p>

                <p>
                    We received a request to reset your TaskFlow password.
                </p>

                <p>
                    Click the link below to create a new password:
                </p>

                <a href="${resetUrl}">
                    Reset My Password
                </a>

                <p>This link expires in 15 minutes.</p>

                <p>
                    If you did not request this, you can ignore this email.
                </p>
            `
        });
    } catch (error) {
        // Remove reset token if email delivery fails
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        throw new AppError(
            "Unable to send password reset email. Please try again later.",
            503
        );
    }

    res.status(200).json({
        success: true,
        message
    });
});


const resetPassword = asyncHandler(async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    // Hash the token received from the reset link
    const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    // Find user with matching token that hasn't expired
    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: Date.now() }
    }).select("+resetPasswordToken +resetPasswordExpires");

    if (!user) {
        throw new AppError(
            "Invalid or expired password reset link",
            400
        );
    }

    // Hash the new password
    user.password = await bcrypt.hash(password, 12);

    // Record password change time
    user.passwordChangedAt = new Date(Date.now() - 1000);

    // Invalidate the reset token
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.status(200).json({
        success: true,
        message: "Password reset successful. Please log in with your new password."
    });
});


module.exports = {
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword
};
