
import { useState } from "react";

function TaskForm({ onTaskCreated, onCancel }) {

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        priority: "medium",
        dueDate: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!formData.title.trim()) {
            setError("Task title is required");
            return;
        }

        setLoading(true);

        try {
            await onTaskCreated({
                ...formData,
                title: formData.title.trim(),
                dueDate: formData.dueDate
                    ? new Date(
                        `${formData.dueDate}T00:00:00`
                      ).toISOString()
                    : null
            });

            setFormData({
                title: "",
                description: "",
                priority: "medium",
                dueDate: ""
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to create task"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="task-form-card">

            <h2>Create New Task</h2>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>

                <label>Task Title *</label>

                <input
                    type="text"
                    name="title"
                    placeholder="Enter task title"
                    value={formData.title}
                    onChange={handleChange}
                    maxLength={100}
                    required
                />

                <label>Description</label>

                <textarea
                    name="description"
                    placeholder="Describe your task..."
                    value={formData.description}
                    onChange={handleChange}
                    maxLength={1000}
                    rows={4}
                />

                <label>Priority</label>

                <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>

                <label>Due Date</label>

                <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleChange}
                />

                <div className="form-actions">

                    <button type="submit" disabled={loading}>
                        {loading ? "Creating..." : "Create Task"}
                    </button>

                    <button
                        type="button"
                        className="cancel-button"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                </div>

            </form>
        </div>
    );
}

export default TaskForm;
