
import { useState } from "react";

function EditTaskForm({ task, onSave, onCancel }) {

    const [formData, setFormData] = useState({
        title: task.title || "",
        description: task.description || "",
        priority: task.priority || "medium",
        status: task.status || "pending",
        dueDate: task.dueDate
            ? new Date(task.dueDate).toISOString().split("T")[0]
            : ""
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
            await onSave({
                ...formData,
                title: formData.title.trim(),
                dueDate: formData.dueDate
                    ? new Date(
                        `${formData.dueDate}T00:00:00`
                      ).toISOString()
                    : null
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to update task"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="edit-form-card">

            <h3>Edit Task</h3>

            {error && (
                <div className="error-message">{error}</div>
            )}

            <form onSubmit={handleSubmit}>

                <label>Title</label>
                <input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    maxLength={100}
                    required
                />

                <label>Description</label>
                <textarea
                    name="description"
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

                <label>Status</label>
                <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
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
                        {loading ? "Saving..." : "Save Changes"}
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

export default EditTaskForm;
