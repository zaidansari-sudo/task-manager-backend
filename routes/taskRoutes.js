import express from "express";
import {
  createTask,
  getUserTasks,
  updateTask,
  deleteTask,
  getAllTasks,
} from "../controllers/taskController.js";
import { protect, admin } from "../middleware/authMiddleware.js";
import Task from "../models/taskModel.js";
import emailUtils from "../utils/email.js"; 
import User from "../models/userModel.js";  // ✅ fix capitalization for model import

const router = express.Router();

// ✅ Only admins can create tasks for users
router.post("/", protect, admin, createTask);

// ✅ Users can get only their tasks
router.get("/my", protect, getUserTasks);

// ✅ Admin can get all tasks (sorted by position)
router.get("/", protect, admin, getAllTasks);

// ✅ Update & delete tasks (admin or the assignee)
router.put("/:id", protect, updateTask);
router.delete("/:id", protect, deleteTask);

// ✅ Reorder tasks (drag-and-drop)
router.patch("/reorder", protect, admin, async (req, res) => {
  try {
    const { orderedTasks } = req.body; 
    // orderedTasks = [{ _id: "taskId1", position: 0 }, { _id: "taskId2", position: 1 }, ...]

    const updatePromises = orderedTasks.map((task) =>
      Task.findByIdAndUpdate(task._id, { position: task.position })
    );

    await Promise.all(updatePromises);

    res.json({ message: "Tasks reordered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to reorder tasks" });
  }
});

// ✅ Mark task complete & notify all admins
router.put("/:taskId/complete", async (req, res) => {
  try {
    const { taskId } = req.params;
    const { userName, userEmail } = req.body;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    task.status = "Completed";  
    await task.save();

    res.json({ message: "Task marked as complete", task });

    // ✅ Find all admins
    const admins = await User.find({ role: "admin" });
    const adminEmails = admins.map((admin) => admin.email);

    if (adminEmails.length > 0) {
      await emailUtils.sendEmail({
        to: adminEmails.join(","),  
        subject: `Task Completed: ${task.title}`,
        text: `User ${userName} (${userEmail}) has completed the task "${task.title}".`,
      });
    }
  } catch (err) {
    console.error("Complete task error:", err);
    
  }
});

export default router;
