const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", enabled: true },
  { key: "users", label: "Users", enabled: true },
  { key: "quizzes", label: "Quizzes", enabled: false },
  { key: "categories", label: "Categories", enabled: false },
  { key: "questions", label: "Questions", enabled: false },
  { key: "attempts", label: "Attempts", enabled: false },
  { key: "results", label: "Results", enabled: false },
  { key: "analytics", label: "Analytics", enabled: false },
  { key: "settings", label: "Settings", enabled: false },
];

function AdminNav({ activeTab, onTabChange }) {
  return (
    <nav className="admin-nav">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.key}
          className={activeTab === item.key ? "nav-item active" : "nav-item"}
          onClick={() => item.enabled && onTabChange(item.key)}
          disabled={!item.enabled}
          title={item.enabled ? item.label : `${item.label} (Coming later)`}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}

export default AdminNav;
