const express = require("express");
const router = express.Router();
const statisticsController = require("../controllers/statisticsController");
const { verifyToken, isAdmin } = require("../middleware/authMiddleware");

// Tất cả route thống kê đều yêu cầu quyền Admin
router.get("/", verifyToken, isAdmin, statisticsController.getGeneralStats);
router.get("/day", verifyToken, isAdmin, statisticsController.getStatsByDay);
router.get("/month", verifyToken, isAdmin, statisticsController.getStatsByMonth);
router.get("/year", verifyToken, isAdmin, statisticsController.getStatsByYear);

module.exports = router;
