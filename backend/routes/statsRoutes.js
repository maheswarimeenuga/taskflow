const express = require("express");
const router = express.Router();
const { getStats, getRecentTasks } = require("../controllers/statsController");

// Dashboard overview
router.get("/overview", getStats);

// Recent tasks
router.get("/recent", getRecentTasks);

module.exports = router;
