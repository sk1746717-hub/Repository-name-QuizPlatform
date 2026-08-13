function StatsCards({ stats }) {
  const cards = [
    { label: "Total Users", value: stats.totalUsers },
    { label: "Total Students", value: stats.totalStudents },
    { label: "Total Admins", value: stats.totalAdmins },
    { label: "Active Users", value: stats.activeUsers },
    { label: "Inactive Users", value: stats.inactiveUsers },
    { label: "Active Students", value: stats.activeStudents },
    { label: "Inactive Students", value: stats.inactiveStudents },
  ];

  return (
    <div className="stats-grid">
      {cards.map((card) => (
        <article key={card.label} className="stat-card">
          <h3>{card.label}</h3>
          <p>{card.value}</p>
        </article>
      ))}
    </div>
  );
}

export default StatsCards;
