const express = require("express");
const authMiddleware = require("../middleware/auth");
const adminMiddleware = require("../middleware/admin");
const {
  listUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
} = require("../controllers/userController");

const router = express.Router();

router.use(authMiddleware, adminMiddleware);

router.get("/", listUsers);
router.get("/:id", getUserById);
router.patch("/:id/status", updateUserStatus);
router.delete("/:id", deleteUser);

module.exports = router;
