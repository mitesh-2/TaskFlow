
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const protect = asyncHandler(async (req, res, next) => {

    // 1. Get authorization header
    const authHeader = req.headers.authorization;

    // 2. Check whether token exists
    if (!authHeader) {
        throw new AppError(
            "Please login to access this resource",
            401
        );
    }

    // 3. Extract and validate Bearer token
    const [scheme, token] = authHeader.trim().split(/\s+/);

    if (scheme !== "Bearer" || !token) {
        throw new AppError(
            "Invalid authorization format",
            401
        );
    }

    // 4. Verify JWT signature and expiration
    const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
    );

    // 5. Find user and include passwordChangedAt
    const user = await User.findById(decoded.id)
        .select("+passwordChangedAt");

    if (!user) {
        throw new AppError(
            "User no longer exists",
            401
        );
    }

    // 6. Invalidate tokens issued before password change
    if (
        user.passwordChangedAt &&
        decoded.iat <
        Math.floor(user.passwordChangedAt.getTime() / 1000)
    ) {
        throw new AppError(
            "Password changed. Please login again.",
            401
        );
    }

    // 7. Block suspended accounts
    if (!user.isActive) {
        throw new AppError(
            "Your account has been suspended. Contact support.",
            403
        );
    }

    // 8. Attach user to request
    req.user = user;

    // 9. Continue to controller
    next();
});

module.exports = protect;
