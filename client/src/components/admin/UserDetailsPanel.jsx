function UserDetailsPanel({ user }) {
  if (!user) {
    return (
      <section className="details-panel">
        <h3>User Details</h3>
        <p className="empty-state">Select a user to view profile details.</p>
      </section>
    );
  }

  return (
    <section className="details-panel">
      <h3>User Details</h3>
      <p><strong>ID:</strong> {user.id}</p>
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Role:</strong> {user.role}</p>
      <p><strong>Status:</strong> {user.status}</p>
      <p><strong>Created At:</strong> {new Date(user.created_at).toLocaleString()}</p>
    </section>
  );
}

export default UserDetailsPanel;
