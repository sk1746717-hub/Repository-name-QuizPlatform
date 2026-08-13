const express = require("express");
const authMiddleware = require("../middleware/auth");
const studentMiddleware = require("../middleware/student");
const { studentTest } = require("../controllers/authorizationController");

const router = express.Router();

router.get("/test", authMiddleware, studentMiddleware, studentTest);

module.exports = router;
