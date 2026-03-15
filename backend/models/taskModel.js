const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    status: {
      type: String,
      enum: ["pending", "in-progress", "done", "overdue"], // Match frontend
      default: "pending",
    },
    date: { type: Date }, // Creation date
    dueDate: { type: Date }, // Due date
    priority: {
      type: String,
      enum: ["low", "medium", "high"], // Lowercase to match frontend
      default: "medium",
    },
    assignee: { type: String },
    category: { type: String },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);