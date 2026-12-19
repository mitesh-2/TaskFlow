
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";
import EditTaskForm from "../components/EditTaskForm";

function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Filters
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [priority, setPriority] = useState("");

    // Pagination
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalTasks: 0,
        limit: 10
    });

    // FETCH TASKS
    const fetchTasks = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/tasks", {
                params: {
                    search: search.trim() || undefined,
                    status: status || undefined,
                    priority: priority || undefined,
                    page,
                    limit: 10
                }
            });

            setTasks(response.data.data);
            setPagination(response.data.pagination);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load tasks"
            );
        } finally {
            setLoading(false);
        }
    };

    // FETCH WHEN FILTERS OR PAGE CHANGE
    useEffect(() => {
        fetchTasks();
    }, [search, status, priority, page]);

    // CREATE TASK
    const handleCreateTask = async (taskData) => {
        await api.post("/tasks", taskData);

        setShowTaskForm(false);
        setEditingTask(null);

        setPage(1);

        if (page === 1) {
            fetchTasks();
        }
    };

    // UPDATE TASK
    const handleUpdateTask = async (id, updatedData) => {
        await api.patch(`/tasks/${id}`, updatedData);

        setEditingTask(null);
        fetchTasks();
    };

    // DELETE TASK
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/tasks/${id}`);

            if (tasks.length === 1 && page > 1) {
                setPage(prev => prev - 1);
            } else {
                fetchTasks();
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete task"
            );
        }
    };

    // UPDATE TASK STATUS
    const handleStatusChange = async (id, newStatus) => {
        try {
            await api.patch(`/tasks/${id}`, {
                status: newStatus
            });

            fetchTasks();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update task"
            );
        }
    };

    // RESET FILTERS
    const resetFilters = () => {
        setSearch("");
        setStatus("");
        setPriority("");
        setPage(1);
    };

    // LOGOUT
    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    // STATISTICS
    const totalTasks = pagination.totalTasks;

    const pendingTasks = tasks.filter(
        task => task.status === "pending"
    ).length;

    const progressTasks = tasks.filter(
        task => task.status === "in-progress"
    ).length;

    const completedTasks = tasks.filter(
        task => task.status === "completed"
    ).length;

    return (
        <div className="dashboard">

            {/* NAVBAR */}
            <header className="dashboard-navbar">
                <h2>TaskFlow</h2>

                <div className="navbar-user">
                    <span>
                        Welcome, {user?.name || "User"}
                    </span>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </header>

            <main className="dashboard-content">

                {/* DASHBOARD HEADING */}
                <div className="dashboard-heading">
                    <div>
                        <h1>Dashboard</h1>
                        <p>
                            Manage your tasks and stay productive.
                        </p>
                    </div>
                </div>

                {/* STATISTICS */}
                <section className="stats-grid">

                    <div className="stat-card">
                        <h3>Total Matching Tasks</h3>
                        <p>{totalTasks}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Pending (Current Page)</h3>
                        <p>{pendingTasks}</p>
                    </div>

                    <div className="stat-card">
                        <h3>In Progress (Current Page)</h3>
                        <p>{progressTasks}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Completed (Current Page)</h3>
                        <p>{completedTasks}</p>
                    </div>

                </section>

                {/* TASK SECTION */}
                <section className="tasks-section">

                    <div className="section-heading">
                        <h2>My Tasks</h2>

                        <button
                            className="create-task-button"
                            onClick={() => {
                                setEditingTask(null);
                                setShowTaskForm(true);
                            }}
                        >
                            + Create Task
                        </button>
                    </div>

                    {/* SEARCH AND FILTERS */}
                    <div className="filter-bar">

                        <input
                            type="text"
                            placeholder="Search tasks..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />

                        <select
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>

                        <select
                            value={priority}
                            onChange={(e) => {
                                setPriority(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">All Priorities</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>

                        <button
                            className="reset-button"
                            onClick={resetFilters}
                        >
                            Reset
                        </button>

                    </div>

                    {/* CREATE TASK FORM */}
                    {showTaskForm && (
                        <TaskForm
                            onTaskCreated={handleCreateTask}
                            onCancel={() => setShowTaskForm(false)}
                        />
                    )}

                    {/* LOADING */}
                    {loading && <p>Loading tasks...</p>}

                    {/* ERROR */}
                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {/* EMPTY STATE */}
                    {!loading && !error && tasks.length === 0 && (
                        <div className="empty-state">
                            <h3>No tasks found</h3>
                            <p>
                                Try changing your search or filters.
                            </p>
                        </div>
                    )}

                    {/* TASK LIST */}
                    {!loading && tasks.length > 0 && (
                        <div className="task-grid">

                            {tasks.map(task => (
                                <div key={task._id}>

                                    {/* EDIT FORM AT SELECTED CARD POSITION */}
                                    {editingTask?._id === task._id ? (

                                        <EditTaskForm
                                            task={task}
                                            onSave={(updatedData) =>
                                                handleUpdateTask(
                                                    task._id,
                                                    updatedData
                                                )
                                            }
                                            onCancel={() =>
                                                setEditingTask(null)
                                            }
                                        />

                                    ) : (

                                        <TaskCard
                                            task={task}
                                            onDelete={handleDelete}
                                            onStatusChange={handleStatusChange}
                                            onEdit={(selectedTask) => {
                                                setShowTaskForm(false);
                                                setEditingTask(selectedTask);
                                            }}
                                        />

                                    )}

                                </div>
                            ))}

                        </div>
                    )}

                    {/* PAGINATION */}
                    {!loading && pagination.totalPages > 1 && (
                        <div className="pagination">

                            <button
                                disabled={page <= 1}
                                onClick={() =>
                                    setPage(prev => prev - 1)
                                }
                            >
                                Previous
                            </button>

                            <span>
                                Page {pagination.currentPage} of{" "}
                                {pagination.totalPages}
                            </span>

                            <button
                                disabled={page >= pagination.totalPages}
                                onClick={() =>
                                    setPage(prev => prev + 1)
                                }
                            >
                                Next
                            </button>

                        </div>
                    )}

                </section>

            </main>
        </div>
    );
}

export default Dashboard;
