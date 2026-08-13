import AdminNav from "./AdminNav";

function AdminLayout({ user, activeTab, onTabChange, onLogout, children }) {
  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div>
          <h2>Admin Dashboard</h2>
          <p>Welcome, {user.name}</p>
        </div>
        <div className="admin-header-actions">
          <span className="role-pill">{user.role}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>

      <div className="admin-body">
        <AdminNav activeTab={activeTab} onTabChange={onTabChange} />
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}

export default AdminLayout;
