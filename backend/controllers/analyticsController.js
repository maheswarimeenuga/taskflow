// controllers/analyticsController.js
const Task = require("../models/taskModel");
const mongoose = require("mongoose");

// GET /api/analytics/weekly
// Returns tasks completed per day for the last 7 days
exports.getWeeklyAnalytics = async (req, res) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user?.id || req.user?._id;
    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    // Compute last 7 days (including today)
    const today = new Date();
    today.setHours(23, 59, 59, 999); // End of today
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 6); // 7 days window
    startDate.setHours(0, 0, 0, 0); // Start of day

    // Aggregate tasks completed grouped by day for this user
    const pipeline = [
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          status: "done", // Changed from "Completed" to "done"
          updatedAt: { $gte: startDate, $lte: today },
        },
      },
      {
        $project: {
          day: {
            $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" },
          },
          title: 1,
        },
      },
      {
        $group: {
          _id: "$day",
          tasksCompleted: { $sum: 1 },
          tasks: { $push: "$title" },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ];

    const results = await Task.aggregate(pipeline);

    // Also get total tasks per day (including pending/in-progress)
    const totalTasksPipeline = [
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          dueDate: { $gte: startDate, $lte: today },
        },
      },
      {
        $project: {
          day: {
            $dateToString: { format: "%Y-%m-%d", date: "$dueDate" },
          },
        },
      },
      {
        $group: {
          _id: "$day",
          totalTasks: { $sum: 1 },
        },
      },
    ];

    const totalResults = await Task.aggregate(totalTasksPipeline);
    
    // Build map for easier lookup
    const completedMap = results.reduce((acc, cur) => {
      acc[cur._id] = cur.tasksCompleted;
      return acc;
    }, {});

    const totalMap = totalResults.reduce((acc, cur) => {
      acc[cur._id] = cur.totalTasks;
      return acc;
    }, {});

    // Build array for each day in the window
    const output = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      
      const dateKey = currentDate.toISOString().split("T")[0]; // YYYY-MM-DD
      const dayName = dayNames[currentDate.getDay()];
      const isToday = i === 6; // Last day is today
      
      const tasksCompleted = completedMap[dateKey] || 0;
      const totalTasks = totalMap[dateKey] || 0;
      const completionRate = totalTasks > 0 
        ? Math.round((tasksCompleted / totalTasks) * 100) 
        : 0;

      output.push({
        day: dayName,
        date: dateKey,
        tasksCompleted,
        totalTasks,
        completionRate,
        isToday,
      });
    }

    res.json({
      success: true,
      data: output,
      timeframe: {
        startDate: startDate.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0],
      }
    });
  } catch (err) {
    console.error("getWeeklyAnalytics error:", err);
    res.status(500).json({ 
      success: false,
      error: "Failed to get analytics",
      message: err.message 
    });
  }
};