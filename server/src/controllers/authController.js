const { validationResult } = require("express-validator");
const pool = require("../config/db");
const { hashPassword, comparePassword } = require("../utils/password");
const { signToken } = require("../utils/jwt");

const mapSafeUser = (user) => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    created_at: user.created_at,
  };
};

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const password = req.body.password;

  try {
    const existingUserResult = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (existingUserResult.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const hashedPassword = await hashPassword(password);

    const insertResult = await pool.query(
      `INSERT INTO users (name, email, password, role, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, role, status, created_at`,
      [name, email, hashedPassword, "STUDENT", "ACTIVE"]
    );

    const user = insertResult.rows[0];

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: mapSafeUser(user),
    });
  } catch (error) {
    console.error("Registration error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error during registration",
    });
  }
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  const email = req.body.email.trim().toLowerCase();
  const password = req.body.password;

  try {
    const userResult = await pool.query(
      `SELECT id, name, email, password, role, status, created_at
       FROM users
       WHERE email = $1`,
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = userResult.rows[0];

    if (user.status !== "ACTIVE") {
      return res.status(401).json({
        success: false,
        message: "User account is inactive",
      });
    }

    const passwordMatches = await comparePassword(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = signToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: mapSafeUser(user),
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};

const logout = async (req, res) => {
  return res.status(200).json({
    success: true,
    message:
      "Logout successful. JWT is stateless, so remove the token on the client side.",
  });
};

const me = async (req, res) => {
  try {
    const userResult = await pool.query(
      `SELECT id, name, email, role, status, created_at
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: mapSafeUser(userResult.rows[0]),
    });
  } catch (error) {
    console.error("Fetch user profile error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching user profile",
    });
  }
};

module.exports = {
  register,
  login,
  logout,
  me,
};
