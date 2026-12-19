
function TaskCard({ task, onDelete, onStatusChange, onEdit }) {
    return (
        <div className="task-card">

            <div className="task-card-header">
                <h3>{task.title}</h3>

                <span className={`priority ${task.priority}`}>
                    {task.priority}
                </span>
            </div>

            <p className="task-description">
                {task.description || "No description"}
            </p>

            {task.dueDate && (
                <p className="task-due-date">
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                </p>
            )}

            <div className="task-card-footer">

                <select
                    value={task.status}
                    onChange={(e) =>
                        onStatusChange(task._id, e.target.value)
                    }
                >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                </select>

                <div className="task-actions">

                <button
                    type="button"
                    className="edit-button"
                    onClick={() => onEdit(task)}
                >
                    Edit
                </button>

                    <button
                        className="delete-button"
                        onClick={() => onDelete(task._id)}
                    >
                        Delete
                    </button>

                </div>

            </div>
        </div>
    );
}

export default TaskCard;
