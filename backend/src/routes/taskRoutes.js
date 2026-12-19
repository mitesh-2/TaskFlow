
const express = require("express");
const router = express.Router();

const validate = require("../middleware/validate");
const protect = require("../middleware/authMiddleware");

const {
    taskSchema,
    updateTaskSchema
} = require("../validators/taskValidator");

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

// AUTHENTICATION: Protect all task routes
router.use(protect);

// CREATE
router.post("/", validate(taskSchema), createTask);

// READ ALL
router.get("/", getTasks);

// READ ONE
router.get("/:id", getTaskById);

// UPDATE
router.patch("/:id", validate(updateTaskSchema), updateTask);

// DELETE
router.delete("/:id", deleteTask);

module.exports = router;
