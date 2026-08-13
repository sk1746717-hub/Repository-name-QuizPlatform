const express = require("express");
const authMiddleware = require("../middleware/auth");
const adminMiddleware = require("../middleware/admin");
const { adminTest } = require("../controllers/authorizationController");

const router = express.Router();

router.get("/test", authMiddleware, adminMiddleware, adminTest);

module.exports = router;
