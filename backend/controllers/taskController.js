// controllers/taskController.js
const Task = require("../models/taskModel");

// GET /api/tasks
// returns recent tasks, optionally limit via ?limit=
exports.getTasks = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 20;
    const tasks = await Task.find().sort({ createdAt: -1 }).limit(limit);
    res.json(tasks);
  } catch (err) {
    console.error("getTasks error:", err);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
};

// POST /api/tasks
exports.createTask = async (req, res) => {
  try {
    const { name, description, due, priority, status } = req.body;
    const newTask = new Task({
      name,
      description: description || "",
      due: due ? new Date(due) : undefined,
      priority: priority || "Medium",
      status: status || "Pending",
    });
    await newTask.save();
    res.status(201).json(newTask);
  } catch (err) {
    console.error("createTask error:", err);
    res.status(400).json({ error: "Failed to create task" });
  }
};

// PATCH /api/tasks/:id
exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    if (updates.due) updates.due = new Date(updates.due);
    const updated = await Task.findByIdAndUpdate(id, updates, { new: true });
    if (!updated) return res.status(404).json({ error: "Task not found" });
    res.json(updated);
  } catch (err) {
    console.error("updateTask error:", err);
    res.status(400).json({ error: "Failed to update task" });
  }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const removed = await Task.findByIdAndDelete(id);
    if (!removed) return res.status(404).json({ error: "Task not found" });
    res.json({ success: true });
  } catch (err) {
    console.error("deleteTask error:", err);
    res.status(400).json({ error: "Failed to delete task" });
  }
};
