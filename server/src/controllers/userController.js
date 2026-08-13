const pool = require("../config/db");

const SAFE_USER_COLUMNS = "id, name, email, role, status, created_at";
const ALLOWED_STATUSES = ["ACTIVE", "INACTIVE"];

const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) {
    return fallback;
  }
  return parsed;
};

const listUsers = async (req, res) => {
  const search = (req.query.search || "").trim();
  const status = (req.query.status || "").trim().toUpperCase();
  const role = (req.query.role || "").trim().toUpperCase();
  const page = parsePositiveInt(req.query.page, 1);
  const limit = Math.min(parsePositiveInt(req.query.limit, 10), 100);
  const offset = (page - 1) * limit;

  if (status && !ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid status filter",
    });
  }

  if (role && role !== "ADMIN" && role !== "STUDENT") {
    return res.status(400).json({
      success: false,
      message: "Invalid role filter",
    });
  }

  const conditions = [];
  const values = [];

  if (search) {
    values.push(`%${search}%`);
    const idx = values.length;
    conditions.push(`(name ILIKE $${idx} OR email ILIKE $${idx})`);
  }

  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }

  if (role) {
    values.push(role);
    conditions.push(`role = $${values.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  try {
    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM users ${whereClause}`,
      values
    );

    const total = countResult.rows[0].total;

    values.push(limit);
    const limitParam = values.length;
    values.push(offset);
    const offsetParam = values.length;

    const usersResult = await pool.query(
      `SELECT ${SAFE_USER_COLUMNS}
       FROM users
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${limitParam}
       OFFSET $${offsetParam}`,
      values
    );

    return res.status(200).json({
      success: true,
      data: {
        users: usersResult.rows,
        pagination: {
          page,
          limit,
          total,
          totalPages: total === 0 ? 0 : Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("List users error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching users",
    });
  }
};

const getUserById = async (req, res) => {
  const userId = Number.parseInt(req.params.id, 10);

  if (Number.isNaN(userId) || userId < 1) {
    return res.status(400).json({
      success: false,
      message: "Invalid user id",
    });
  }

  try {
    const userResult = await pool.query(
      `SELECT ${SAFE_USER_COLUMNS}
       FROM users
       WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: userResult.rows[0],
    });
  } catch (error) {
    console.error("Get user by id error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching user profile",
    });
  }
};

const updateUserStatus = async (req, res) => {
  const userId = Number.parseInt(req.params.id, 10);
  const newStatus = (req.body.status || "").trim().toUpperCase();

  if (Number.isNaN(userId) || userId < 1) {
    return res.status(400).json({
      success: false,
      message: "Invalid user id",
    });
  }

  if (!ALLOWED_STATUSES.includes(newStatus)) {
    return res.status(400).json({
      success: false,
      message: "Invalid status value",
    });
  }

  if (Number(req.user.id) === userId && newStatus !== "ACTIVE") {
    return res.status(400).json({
      success: false,
      message: "Admin cannot deactivate their own account",
    });
  }

  try {
    const updateResult = await pool.query(
      `UPDATE users
       SET status = $1
       WHERE id = $2
       RETURNING ${SAFE_USER_COLUMNS}`,
      [newStatus, userId]
    );

    if (updateResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User status updated successfully",
      data: updateResult.rows[0],
    });
  } catch (error) {
    console.error("Update user status error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while updating user status",
    });
  }
};

const deleteUser = async (req, res) => {
  const userId = Number.parseInt(req.params.id, 10);

  if (Number.isNaN(userId) || userId < 1) {
    return res.status(400).json({
      success: false,
      message: "Invalid user id",
    });
  }

  if (Number(req.user.id) === userId) {
    return res.status(400).json({
      success: false,
      message: "Admin cannot delete their own account",
    });
  }

  try {
    const deleteResult = await pool.query(
      `DELETE FROM users
       WHERE id = $1
       RETURNING id, name, email, role, status, created_at`,
      [userId]
    );

    if (deleteResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: deleteResult.rows[0],
    });
  } catch (error) {
    console.error("Delete user error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting user",
    });
  }
};

module.exports = {
  listUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
};
