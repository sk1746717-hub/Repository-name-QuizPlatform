const express = require("express");
const authMiddleware = require("../middleware/auth");
const adminMiddleware = require("../middleware/admin");
const { getDashboardStats } = require("../controllers/dashboardController");

const router = express.Router();

router.get("/stats", authMiddleware, adminMiddleware, getDashboardStats);

module.exports = router;
