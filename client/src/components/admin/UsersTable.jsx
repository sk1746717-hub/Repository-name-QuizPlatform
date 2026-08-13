function UsersTable({ users, selectedUserId, onSelectUser, onToggleStatus, onDeleteUser }) {
  if (!users.length) {
    return <p className="empty-state">No users found.</p>;
  }

  return (
    <div className="table-wrapper">
      <table className="users-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className={Number(selectedUserId) === Number(user.id) ? "selected" : ""}>
              <td>{user.id}</td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{user.status}</td>
              <td>{new Date(user.created_at).toLocaleString()}</td>
              <td className="actions-cell">
                <button onClick={() => onSelectUser(user.id)}>View</button>
                <button
                  onClick={() => onToggleStatus(user)}
                >
                  {user.status === "ACTIVE" ? "Deactivate" : "Activate"}
                </button>
                <button className="danger" onClick={() => onDeleteUser(user)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UsersTable;
