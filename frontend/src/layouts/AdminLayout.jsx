
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AdminLayout.css";

function AdminLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="admin-layout">

            {/* Sidebar */}
            <aside className="admin-sidebar">

                <div className="admin-brand">
                    <h2>TaskFlow</h2>
                    <span>ADMIN PANEL</span>
                </div>

                <nav className="admin-nav">

                    <NavLink
                        to="/admin"
                        end
                        className={({ isActive }) =>
                            isActive
                                ? "admin-nav-link active"
                                : "admin-nav-link"
                        }
                    >
                        <span>▦</span>
                        Overview
                    </NavLink>

                    <NavLink
                        to="/admin/users"
                        className={({ isActive }) =>
                            isActive
                                ? "admin-nav-link active"
                                : "admin-nav-link"
                        }
                    >
                        <span>♙</span>
                        Users
                    </NavLink>

                    <NavLink
                        to="/dashboard"
                        className="admin-nav-link"
                    >
                        <span>←</span>
                        User Dashboard
                    </NavLink>

                </nav>

                {/* Sidebar bottom */}
                <div className="admin-sidebar-bottom">
                    <p>Logged in as</p>

                    <strong>{user?.name || "Admin"}</strong>

                    <span>{user?.email}</span>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>

            </aside>

            {/* Main content */}
            <main className="admin-main">

                <header className="admin-topbar">
                    <div>
                        <h3>Administration</h3>
                        <p>Manage your TaskFlow application</p>
                    </div>

                    <span className="admin-role-badge">
                        ADMIN
                    </span>
                </header>

                {/* Nested pages render here */}
                <section className="admin-content">
                    <Outlet />
                </section>

            </main>

        </div>
    );
}

export default AdminLayout;
