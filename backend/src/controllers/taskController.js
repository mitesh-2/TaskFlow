
const Task = require("../models/Task");
const mongoose = require("mongoose");

const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

// CREATE TASK
const createTask = asyncHandler(async (req, res) => {
    const { title, description, priority, status, dueDate } = req.body;

    const task = await Task.create({
        title: title.trim(),
        description,
        priority,
        status,
        dueDate,

        // Assign task to logged-in user
        user: req.user._id
    });

    res.status(201).json({
        success: true,
        message: "Task created successfully",
        data: task
    });
});


// GET ALL TASKS
const getTasks = asyncHandler(async (req, res) => {

    const {
        status,
        priority,
        search,
        page = 1,
        limit = 10
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    // Validate pagination
    if (
        !Number.isInteger(pageNumber) ||
        !Number.isInteger(limitNumber) ||
        pageNumber < 1 ||
        limitNumber < 1 ||
        limitNumber > 100
    ) {
        throw new AppError("Invalid pagination values", 400);
    }

    // IMPORTANT: Only fetch logged-in user's tasks
    const filter = {
        user: req.user._id
    };

    // Status filter
    if (status) {
        if (!["pending", "in-progress", "completed"].includes(status)) {
            throw new AppError("Invalid status", 400);
        }

        filter.status = status;
    }

    // Priority filter
    if (priority) {
        if (!["low", "medium", "high"].includes(priority)) {
            throw new AppError("Invalid priority", 400);
        }

        filter.priority = priority;
    }

    // Search
    if (search) {
        const escapedSearch = search.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        filter.title = {
            $regex: escapedSearch,
            $options: "i"
        };
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [tasks, totalTasks] = await Promise.all([
        Task.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNumber),

        Task.countDocuments(filter)
    ]);

    res.status(200).json({
        success: true,
        count: tasks.length,
        pagination: {
            currentPage: pageNumber,
            totalPages: Math.ceil(totalTasks / limitNumber),
            totalTasks,
            limit: limitNumber
        },
        data: tasks
    });
});


// GET SINGLE TASK
const getTaskById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError("Invalid task ID", 400);
    }

    // Find task belonging to logged-in user
    const task = await Task.findOne({
        _id: id,
        user: req.user._id
    });

    if (!task) {
        throw new AppError("Task not found", 404);
    }

    res.status(200).json({
        success: true,
        data: task
    });
});


// UPDATE TASK
const updateTask = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError("Invalid task ID", 400);
    }

    const allowedFields = [
        "title",
        "description",
        "status",
        "priority",
        "dueDate"
    ];

    const updates = {};

    allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    });

    if (updates.title !== undefined) {
        if (
            typeof updates.title !== "string" ||
            !updates.title.trim()
        ) {
            throw new AppError("Title cannot be empty", 400);
        }

        updates.title = updates.title.trim();
    }

    if (Object.keys(updates).length === 0) {
        throw new AppError("No valid update fields provided", 400);
    }

    // Update only if task belongs to logged-in user
    const task = await Task.findOneAndUpdate(
        {
            _id: id,
            user: req.user._id
        },
        updates,
        {
            new: true,
            runValidators: true
        }
    );

    if (!task) {
        throw new AppError("Task not found", 404);
    }

    res.status(200).json({
        success: true,
        message: "Task updated successfully",
        data: task
    });
});


// DELETE TASK
const deleteTask = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError("Invalid task ID", 400);
    }

    // Delete only if task belongs to logged-in user
    const task = await Task.findOneAndDelete({
        _id: id,
        user: req.user._id
    });

    if (!task) {
        throw new AppError("Task not found", 404);
    }

    res.status(200).json({
        success: true,
        message: "Task deleted successfully"
    });
});


module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
};
