const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const requireAdmin = asyncHandler(async (req, res, next) => {

    if (!req.user) {
        throw new AppError("Authentication required", 401);
    }

    if (req.user.role !== "admin") {
        throw new AppError(
            "Access denied. Admin privileges required.",
            403
        );
    }

    next();
});

module.exports = requireAdmin;