import { useEffect, useState } from "react";
import api from "../services/api";
import "./AdminDashboard.css";
function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOverview = async () => {
            try {
                const response = await api.get("/admin/overview");
                setStats(response.data.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load admin statistics."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchOverview();
    }, []);

    if (loading) {
        return <p>Loading admin dashboard...</p>;
    }

    if (error) {
        return <p className="admin-error">{error}</p>;
    }

    const userCards = [
        {
            title: "Total Users",
            value: stats.users.total,
            color: "blue"
        },
        {
            title: "Active Users",
            value: stats.users.active,
            color: "green"
        },
        {
            title: "Suspended Users",
            value: stats.users.suspended,
            color: "red"
        }
    ];

    const taskCards = [
        {
            title: "Total Tasks",
            value: stats.tasks.total,
            color: "blue"
        },
        {
            title: "Completed",
            value: stats.tasks.completed,
            color: "green"
        },
        {
            title: "Pending",
            value: stats.tasks.pending,
            color: "orange"
        },
        {
            title: "In Progress",
            value: stats.tasks.inProgress,
            color: "purple"
        }
    ];

    return (
        <div className="admin-dashboard">

            <div className="admin-page-heading">
                <div>
                    <h1>Dashboard Overview</h1>
                    <p>Monitor your TaskFlow application.</p>
                </div>
            </div>

            <h2 className="admin-section-title">User Statistics</h2>

            <div className="admin-stats-grid">
                {userCards.map((card) => (
                    <div
                        className={`admin-stat-card ${card.color}`}
                        key={card.title}
                    >
                        <p>{card.title}</p>
                        <h2>{card.value}</h2>
                    </div>
                ))}
            </div>

            <h2 className="admin-section-title">Task Statistics</h2>

            <div className="admin-stats-grid">
                {taskCards.map((card) => (
                    <div
                        className={`admin-stat-card ${card.color}`}
                        key={card.title}
                    >
                        <p>{card.title}</p>
                        <h2>{card.value}</h2>
                    </div>
                ))}
            </div>

            <div className="admin-completion-card">
                <div className="completion-heading">
                    <div>
                        <h3>Task Completion Rate</h3>
                        <p>Percentage of all tasks completed</p>
                    </div>

                    <strong>{stats.tasks.completionRate}%</strong>
                </div>

                <div className="completion-track">
                    <div
                        className="completion-fill"
                        style={{
                            width: `${stats.tasks.completionRate}%`
                        }}
                    />
                </div>
            </div>

        </div>
    );
}

export default AdminDashboard;