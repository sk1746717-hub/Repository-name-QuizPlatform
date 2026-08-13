import { useEffect, useState } from "react";
import {
  fetchUsers,
  fetchUserById,
  updateUserStatus,
  deleteUserById,
} from "../../services/adminService";
import UsersTable from "./UsersTable";
import UserDetailsPanel from "./UserDetailsPanel";

function AdminUsers({ token, currentUserId }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, total: 0 });
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = async (targetPage = page) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetchUsers(token, {
        search: search || undefined,
        status: statusFilter || undefined,
        role: roleFilter || undefined,
        page: targetPage,
        limit: 10,
      });

      setUsers(response.data.users);
      setPagination(response.data.pagination);
      setPage(response.data.pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(1);
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    setMessage("");
    loadUsers(1);
  };

  const handleSelectUser = async (userId) => {
    setSelectedUserId(userId);
    setError("");

    try {
      const response = await fetchUserById(token, userId);
      setSelectedUser(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load user details");
      setSelectedUser(null);
    }
  };

  const handleToggleStatus = async (user) => {
    setError("");
    setMessage("");

    const nextStatus = user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const confirmed = window.confirm(
      `Are you sure you want to set ${user.name}'s status to ${nextStatus}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await updateUserStatus(token, user.id, nextStatus);
      setMessage(response.message);

      if (Number(user.id) === Number(selectedUserId)) {
        setSelectedUser(response.data);
      }

      await loadUsers(page);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update user status");
    }
  };

  const handleDeleteUser = async (user) => {
    setError("");
    setMessage("");

    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name} (${user.email})?`
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await deleteUserById(token, user.id);
      setMessage(response.message);

      if (Number(user.id) === Number(selectedUserId)) {
        setSelectedUserId(null);
        setSelectedUser(null);
      }

      await loadUsers(page);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user");
    }
  };

  return (
    <section>
      <h3>User Management</h3>

      <form className="filters" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search by name or email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="">All Statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>

        <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
          <option value="">All Roles</option>
          <option value="ADMIN">ADMIN</option>
          <option value="STUDENT">STUDENT</option>
        </select>

        <button type="submit">Search</button>
      </form>

      {message ? <p className="success-state">{message}</p> : null}
      {error ? <p className="error-state">{error}</p> : null}

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <UsersTable
          users={users}
          selectedUserId={selectedUserId}
          onSelectUser={handleSelectUser}
          onToggleStatus={handleToggleStatus}
          onDeleteUser={handleDeleteUser}
        />
      )}

      <div className="pagination-row">
        <button
          onClick={() => loadUsers(Math.max(1, page - 1))}
          disabled={page <= 1}
        >
          Previous
        </button>
        <span>
          Page {pagination.page} of {Math.max(1, pagination.totalPages)} | Total users: {pagination.total}
        </span>
        <button
          onClick={() => loadUsers(Math.min(pagination.totalPages || 1, page + 1))}
          disabled={page >= (pagination.totalPages || 1)}
        >
          Next
        </button>
      </div>

      <UserDetailsPanel user={selectedUser} currentUserId={currentUserId} />
    </section>
  );
}

export default AdminUsers;
