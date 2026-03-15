// routes/analyticsRoutes.js - This will now work correctly
const express = require("express");
const router = express.Router();
const { getWeeklyAnalytics } = require("../controllers/analyticsController");
const { protect } = require("../config/passport"); // Now this will work!

// All analytics routes require authentication
router.get("/weekly", protect, getWeeklyAnalytics);

module.exports = router;