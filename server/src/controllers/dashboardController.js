const pool = require("../config/db");

const getDashboardStats = async (req, res) => {
  try {
    const statsResult = await pool.query(
      `SELECT
         COUNT(*)::int AS total_users,
         COUNT(*) FILTER (WHERE role = 'STUDENT')::int AS total_students,
         COUNT(*) FILTER (WHERE role = 'ADMIN')::int AS total_admins,
         COUNT(*) FILTER (WHERE status = 'ACTIVE')::int AS active_users,
         COUNT(*) FILTER (WHERE status = 'INACTIVE')::int AS inactive_users,
         COUNT(*) FILTER (WHERE role = 'STUDENT' AND status = 'ACTIVE')::int AS active_students,
         COUNT(*) FILTER (WHERE role = 'STUDENT' AND status = 'INACTIVE')::int AS inactive_students
       FROM users`
    );

    const stats = statsResult.rows[0];

    return res.status(200).json({
      success: true,
      data: {
        totalUsers: stats.total_users,
        totalStudents: stats.total_students,
        totalAdmins: stats.total_admins,
        activeUsers: stats.active_users,
        inactiveUsers: stats.inactive_users,
        activeStudents: stats.active_students,
        inactiveStudents: stats.inactive_students,
        upcomingMetrics: {
          totalQuizzes: null,
          publishedQuizzes: null,
          draftQuizzes: null,
          totalQuestions: null,
          totalQuizAttempts: null,
          averageScore: null,
          totalPassedAttempts: null,
          totalFailedAttempts: null,
        },
      },
      message:
        "Only currently available database statistics are returned. Quiz and attempt metrics will be added in later phases.",
    });
  } catch (error) {
    console.error("Dashboard stats error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching dashboard stats",
    });
  }
};

module.exports = {
  getDashboardStats,
};
