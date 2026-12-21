
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import "./AdminUsers.css";

function AdminUsers() {
    // Users and filters
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);

    // Loading and error states
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    // Modal and notification states
    const [confirmAction, setConfirmAction] = useState(null);
    const [notification, setNotification] = useState(null);

    // User details states
    const [selectedUser, setSelectedUser] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    // Fetch users
    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/admin/users", {
                params: {
                    search: debouncedSearch,
                    status,
                    page,
                    limit: 10
                }
            });

            setUsers(response.data.data.users);
            setPagination(response.data.data.pagination);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load users."
            );
        } finally {
            setLoading(false);
        }
    }, [debouncedSearch, status, page]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    // Show notification
    const showNotification = (type, message) => {
        setNotification({ type, message });
    };

    // Fetch selected user's details
    const handleViewDetails = async (userId) => {
        try {
            setDetailsLoading(true);
            setSelectedUser(null);

            const response = await api.get(`/admin/users/${userId}`);

            setSelectedUser(response.data.data.user);

        } catch (err) {
            showNotification(
                "error",
                err.response?.data?.message ||
                "Unable to load user details."
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    // Open confirmation modal for account status
    const handleStatusChange = (user) => {
        const action = user.isActive ? "suspend" : "activate";

        setConfirmAction({
            type: "status",
            user,
            value: !user.isActive,
            title: `${action === "suspend" ? "Suspend" : "Activate"} Account`,
            message: `Are you sure you want to ${action} ${user.name}'s account?`,
            buttonText: action === "suspend"
                ? "Suspend Account"
                : "Activate Account"
        });
    };

    // Open confirmation modal for role change
    const handleRoleChange = (user) => {
        const newRole = user.role === "admin" ? "user" : "admin";

        setConfirmAction({
            type: "role",
            user,
            value: newRole,
            title: "Change User Role",
            message: `Are you sure you want to change ${user.name}'s role to ${newRole}?`,
            buttonText: `Make ${newRole === "admin" ? "Admin" : "User"}`
        });
    };

    // Execute confirmed action
    const executeAction = async () => {
        if (!confirmAction) return;

        const { type, user, value } = confirmAction;

        try {
            setUpdatingId(user._id);
            setConfirmAction(null);

            if (type === "status") {
                await api.patch(`/admin/users/${user._id}/status`, {
                    isActive: value
                });
            } else {
                await api.patch(`/admin/users/${user._id}/role`, {
                    role: value
                });
            }

            showNotification("success", "User updated successfully.");

            await fetchUsers();

        } catch (err) {
            showNotification(
                "error",
                err.response?.data?.message ||
                "Unable to update user."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="admin-users">

            <div className="admin-page-heading">
                <div>
                    <h1>User Management</h1>
                    <p>Manage registered TaskFlow accounts.</p>
                </div>
            </div>

            {/* Notification */}
            {notification && (
                <div className={`admin-notification ${notification.type}`}>
                    <span>{notification.message}</span>
                    <button onClick={() => setNotification(null)}>
                        ×
                    </button>
                </div>
            )}

            {/* Search and filter */}
            <div className="admin-users-toolbar">

                <input
                    type="text"
                    placeholder="Search by name or email..."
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
                    <option value="all">All Users</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                </select>

            </div>

            {error && (
                <div className="admin-error">{error}</div>
            )}

            {/* Users table */}
            <div className="admin-users-table-wrapper">

                {loading ? (
                    <p className="admin-loading">Loading users...</p>
                ) : users.length === 0 ? (
                    <p className="admin-empty">No users found.</p>
                ) : (
                    <table className="admin-users-table">

                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Registered</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {users.map((user) => (
                                <tr key={user._id}>
                                    <td>
                                        <strong>{user.name}</strong>
                                    </td>

                                    <td>{user.email}</td>

                                    <td>
                                        <span className={`user-role ${user.role}`}>
                                            {user.role}
                                        </span>
                                    </td>

                                    <td>
                                        <span className={`user-status ${user.isActive ? "active" : "suspended"}`}>
                                            {user.isActive ? "Active" : "Suspended"}
                                        </span>
                                    </td>

                                    <td>
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </td>

                                    <td>
                                        <div className="user-action-buttons">

                                            <button
                                                className="role-action"
                                                onClick={() => handleViewDetails(user._id)}
                                                disabled={detailsLoading}
                                            >
                                                View Details
                                            </button>

                                            <button
                                                className="role-action"
                                                disabled={updatingId === user._id}
                                                onClick={() => handleRoleChange(user)}
                                            >
                                                {user.role === "admin"
                                                    ? "Make User"
                                                    : "Make Admin"}
                                            </button>

                                            <button
                                                className={user.isActive
                                                    ? "suspend-action"
                                                    : "activate-action"}
                                                disabled={updatingId === user._id}
                                                onClick={() => handleStatusChange(user)}
                                            >
                                                {updatingId === user._id
                                                    ? "Updating..."
                                                    : user.isActive
                                                        ? "Suspend"
                                                        : "Activate"}
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                )}

            </div>

            {/* Pagination */}
            {pagination && (
                <div className="admin-pagination">
                    <span>
                        Page {pagination.currentPage} of{" "}
                        {Math.max(1, pagination.totalPages)}
                        {" "}({pagination.totalUsers} users)
                    </span>

                    <div>
                        <button
                            disabled={page <= 1 || loading}
                            onClick={() => setPage((prev) => prev - 1)}
                        >
                            Previous
                        </button>

                        <button
                            disabled={page >= pagination.totalPages || loading}
                            onClick={() => setPage((prev) => prev + 1)}
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* User Details Modal */}
            {(selectedUser || detailsLoading) && (
                <div
                    className="admin-modal-overlay"
                    onClick={() => {
                        if (!detailsLoading) {
                            setSelectedUser(null);
                        }
                    }}
                >
                    <div
                        className="admin-confirm-modal user-details-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="user-details-header">
                            <h2>User Details</h2>

                            <button
                                onClick={() => setSelectedUser(null)}
                                disabled={detailsLoading}
                                aria-label="Close user details"
                            >
                                ×
                            </button>
                        </div>

                        {detailsLoading ? (
                            <p className="admin-loading">
                                Loading user details...
                            </p>
                        ) : selectedUser && (
                            <>
                                <div className="user-details-content">

                                    <div className="user-detail-item">
                                        <span>Full Name</span>
                                        <strong>{selectedUser.name}</strong>
                                    </div>

                                    <div className="user-detail-item">
                                        <span>Email Address</span>
                                        <strong>{selectedUser.email}</strong>
                                    </div>

                                    <div className="user-detail-item">
                                        <span>Account Role</span>
                                        <strong>{selectedUser.role}</strong>
                                    </div>

                                    <div className="user-detail-item">
                                        <span>Account Status</span>
                                        <strong className={
                                            selectedUser.isActive
                                                ? "detail-status-active"
                                                : "detail-status-suspended"
                                        }>
                                            {selectedUser.isActive
                                                ? "Active"
                                                : "Suspended"}
                                        </strong>
                                    </div>

                                    <div className="user-detail-item">
                                        <span>Registered On</span>
                                        <strong>
                                            {new Date(
                                                selectedUser.createdAt
                                            ).toLocaleString()}
                                        </strong>
                                    </div>

                                    <div className="user-detail-item">
                                        <span>Last Updated</span>
                                        <strong>
                                            {new Date(
                                                selectedUser.updatedAt
                                            ).toLocaleString()}
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-modal-actions">
                                    <button
                                        className="modal-cancel"
                                        onClick={() => setSelectedUser(null)}
                                    >
                                        Close
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Confirmation modal */}
            {confirmAction && (
                <div className="admin-modal-overlay">
                    <div className="admin-confirm-modal">

                        <h2>{confirmAction.title}</h2>

                        <p>{confirmAction.message}</p>

                        <div className="admin-modal-actions">
                            <button
                                className="modal-cancel"
                                onClick={() => setConfirmAction(null)}
                            >
                                Cancel
                            </button>

                            <button
                                className="modal-confirm"
                                onClick={executeAction}
                            >
                                {confirmAction.buttonText}
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}

export default AdminUsers;
