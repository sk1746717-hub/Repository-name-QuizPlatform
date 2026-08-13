import { useEffect, useState } from "react";
import { fetchDashboardStats } from "../../services/adminService";
import StatsCards from "./StatsCards";

function AdminDashboard({ token }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetchDashboardStats(token);
        setStats(response.data);
      } catch (err) {
        const message = err.response?.data?.message || "Failed to load dashboard stats";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [token]);

  if (loading) {
    return <p>Loading dashboard statistics...</p>;
  }

  if (error) {
    return <p className="error-state">{error}</p>;
  }

  return (
    <section>
      <h3>Dashboard Statistics</h3>
      {stats ? <StatsCards stats={stats} /> : <p className="empty-state">No stats available.</p>}
      <p className="hint-text">
        Quiz, question, and attempt statistics will appear in later phases when those tables are added.
      </p>
    </section>
  );
}

export default AdminDashboard;
