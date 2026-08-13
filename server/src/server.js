require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const studentRoutes = require("./routes/studentRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Test PostgreSQL connection
pool
  .query("SELECT NOW()")
  .then(() => {
    console.log("PostgreSQL connected successfully");
  })
  .catch((error) => {
    console.error("PostgreSQL connection failed:", error.message);
  });

// Health check API
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Quiz Platform API is running",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Authorization test routes
app.use("/api/admin", adminRoutes);
app.use("/api/student", studentRoutes);

// Admin dashboard and user management routes
app.use("/api/admin/dashboard", dashboardRoutes);
app.use("/api/users", userRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});