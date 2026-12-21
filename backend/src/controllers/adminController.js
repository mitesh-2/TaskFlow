const User = require("../models/User");
const Task = require("../models/Task");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const mongoose = require("mongoose");
const getAdminOverview = asyncHandler(async (req, res) => {

    // User statistics
    const [
        totalUsers,
        activeUsers,
        suspendedUsers,
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks
    ] = await Promise.all([

        User.countDocuments(),

        User.countDocuments({ isActive: true }),

        User.countDocuments({ isActive: false }),

        Task.countDocuments(),

        Task.countDocuments({ status: "completed" }),

        Task.countDocuments({ status: "pending" }),

        Task.countDocuments({ status: "in-progress" })
    ]);

    const completionRate = totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    res.status(200).json({
        success: true,
        data: {
            users: {
                total: totalUsers,
                active: activeUsers,
                suspended: suspendedUsers
            },
            tasks: {
                total: totalTasks,
                completed: completedTasks,
                pending: pendingTasks,
                inProgress: inProgressTasks,
                completionRate
            }
        }
    });
});
// Get all users with search, filters and pagination
const getAllUsers = asyncHandler(async (req, res) => {
    const { search = "", status = "all" } = req.query;

    // Pagination
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
        50,
        Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    // Build database filter
    const filter = {};

    // Search by name or email
    if (search.trim()) {
        const escapedSearch = search.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        filter.$or = [
            { name: { $regex: escapedSearch, $options: "i" } },
            { email: { $regex: escapedSearch, $options: "i" } }
        ];
    }

    // Filter by account status
    if (status === "active") {
        filter.isActive = true;
    } else if (status === "suspended") {
        filter.isActive = false;
    } else if (status !== "all") {
        throw new AppError("Invalid status filter", 400);
    }

    // Fetch users and total count
    const [users, totalUsers] = await Promise.all([
        User.find(filter)
            .select("name email role isActive createdAt")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        User.countDocuments(filter)
    ]);

    res.status(200).json({
        success: true,
        data: {
            users,
            pagination: {
                totalUsers,
                currentPage: page,
                totalPages: Math.ceil(totalUsers / limit),
                limit
            }
        }
    });
});

// Update user account status
const updateUserStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { isActive } = req.body;

    // Validate input
    if (typeof isActive !== "boolean") {
        throw new AppError(
            "isActive must be true or false",
            400
        );
    }

    // Prevent admin from suspending their own account
    if (req.user._id.toString() === id && !isActive) {
        throw new AppError(
            "You cannot suspend your own account",
            400
        );
    }

    const user = await User.findById(id);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    user.isActive = isActive;

    await user.save();

    res.status(200).json({
        success: true,
        message: isActive
            ? "User account activated successfully"
            : "User account suspended successfully",
        data: {
            id: user._id,
            name: user.name,
            email: user.email,
            isActive: user.isActive
        }
    });
});
// Get details of a specific user
const getUserDetails = asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError("Invalid user ID", 400);
    }

    const user = await User.findById(id).select(
        "name email role isActive createdAt updatedAt"
    );

    if (!user) {
        throw new AppError("User not found", 404);
    }

    res.status(200).json({
        success: true,
        data: {
            user
        }
    });
});
// Update a user's role
const updateUserRole = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { role } = req.body;

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError("Invalid user ID", 400);
    }

    // Validate role
    if (!["user", "admin"].includes(role)) {
        throw new AppError("Role must be user or admin", 400);
    }

    // Prevent changing your own role
    if (req.user._id.toString() === id) {
        throw new AppError(
            "You cannot change your own role",
            400
        );
    }

    const user = await User.findById(id);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    // Prevent demoting the last admin
    if (user.role === "admin" && role === "user") {
        const adminCount = await User.countDocuments({
            role: "admin"
        });

        if (adminCount <= 1) {
            throw new AppError(
                "Cannot remove the last admin",
                400
            );
        }
    }

    user.role = role;
    await user.save();

    res.status(200).json({
        success: true,
        message: "User role updated successfully",
        data: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});
module.exports = {
    getAdminOverview,
    getAllUsers,
    updateUserStatus,
    getUserDetails,
    updateUserRole
};