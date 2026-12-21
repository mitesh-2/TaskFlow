
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const protect = asyncHandler(async (req, res, next) => {

    // 1. Get authorization header
    const authHeader = req.headers.authorization;

    // 2. Check whether token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new AppError("Please login to access this resource", 401);
    }

    // 3. Extract token
    const token = authHeader.split(" ")[1];

    if (!token) {
        throw new AppError("Invalid authorization format", 401);
    }

    // 4. Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 5. Find the user
const user = await User.findById(decoded.id);

if (!user) {
    throw new AppError("User no longer exists", 401);
}

// Block suspended accounts
if (!user.isActive) {
    throw new AppError(
        "Your account has been suspended. Contact support.",
        403
    );
}

    // 6. Attach user to request
    req.user = user;

    // 7. Continue to controller
    next();
});

module.exports = protect;
