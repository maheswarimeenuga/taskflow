const Task = require("../models/taskModel");

// @desc Get dashboard overview stats
exports.getStats = async (req, res) => {
  try {
    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ status: "Completed" });
    const pendingTasks = await Task.countDocuments({ status: "Pending" });
    const inProgressTasks = await Task.countDocuments({ status: "In Progress" });

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      productivity: totalTasks
        ? Math.round((completedTasks / totalTasks) * 100) + "%"
        : "0%",
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// @desc Get recent tasks
exports.getRecentTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .sort({ createdAt: -1 })
      .limit(5);

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};
