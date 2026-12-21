
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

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

module.exports = {
    registerUser,
    loginUser
};
