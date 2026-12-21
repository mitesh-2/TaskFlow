const express = require("express");

const protect = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/adminMiddleware");

const {
    getAdminOverview,
    getAllUsers,
    updateUserStatus,
    getUserDetails,
    updateUserRole
} = require("../controllers/adminController");

const router = express.Router();

// Authentication and admin authorization
router.use(protect, requireAdmin);

// Admin overview
router.get("/overview", getAdminOverview);

// Get all users
router.get("/users", getAllUsers);
// Activate or suspend a user
router.patch("/users/:id/status", updateUserStatus);

// Get individual user details
router.get("/users/:id", getUserDetails);

// Update a user's role
router.patch("/users/:id/role", updateUserRole);

module.exports = router;