
const express = require("express");

const cors = require("cors");

const taskRoutes = require("./routes/taskRoutes");
const errorHandler = require("./middleware/errorMiddleware");
const AppError = require("./utils/AppError");
const adminRoutes = require("./routes/adminRoutes");
const app = express();
const authRoutes = require("./routes/authRoutes");

// Trust Render's reverse proxy
app.set("trust proxy", 1);
// Global middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TaskFlow API is running!"
    });
});

// Task routes
app.use("/api/tasks", taskRoutes);


app.use("/api/auth", authRoutes);

app.use("/api/admin", adminRoutes);
// Handle unknown routes (404)
app.use((req, res, next) => {
    next(new AppError(`Route not found: ${req.originalUrl}`, 404));
});

// Global error handler (must be last)
app.use(errorHandler);

module.exports = app;
