import Task from "../models/taskModel.js";
import User from "../models/userModel.js";
import emailUtils from "../utils/email.js"; // import the email utility

// ✅ Create Task (Admins can assign tasks)
export const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, assignedTo, dueDate, position } = req.body;

    if (!title || !assignedTo) {
      return res.status(400).json({ message: "Title and assignee required" });
    }

    const count = await Task.countDocuments();
    const taskPosition = position !== undefined ? position : count; // default: append at end

    // Shift tasks after the desired position
    await Task.updateMany(
      { position: { $gte: taskPosition } },
      { $inc: { position: 1 } }
    );

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      assignedTo,
      dueDate,
      position: taskPosition,
    });

    // 📩 Send email notification to assigned user
    const user = await User.findById(assignedTo);
    if (user) {
      await emailUtils.sendTaskEmail(
        user.email,
        "New Task Assigned",
        `You have been assigned a new task: "${title}".\n\nDescription: ${description || "No description"}\n\nDue Date: ${dueDate ? new Date(dueDate).toDateString() : "No due date"}`
      );
    }

    res.status(201).json(task);
  } catch (err) {
    console.error("Create Task Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ✅ Get All Tasks (Admin only)
export const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.find({}).sort({ position: 1 }); // sort by position
    res.status(200).json(tasks);
  } catch (err) {
    console.error("Get All Tasks Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ✅ Get Tasks for Logged-in User
export const getUserTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id }).sort({ position: 1 });
    res.status(200).json(tasks);
  } catch (err) {
    console.error("Get User Tasks Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ✅ Update Task
export const updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    let filter = { _id: req.params.id };
    if (req.user.role !== "admin") filter.assignedTo = req.user._id;

    const task = await Task.findOneAndUpdate(
      filter,
      { title, description, status, priority, dueDate },
      { new: true }
    );

    if (!task) return res.status(404).json({ message: "Task not found or not authorized" });

    // 📩 Notify assigned user about the update
    const user = await User.findById(task.assignedTo);
    if (user) {
      await emailUtils.sendTaskEmail(
        user.email,
        "Task Updated",
        `Your task "${task.title}" has been updated.\n\nStatus: ${task.status}\nPriority: ${task.priority}\nDue Date: ${task.dueDate ? new Date(task.dueDate).toDateString() : "No due date"}`
      );
    }

    res.json(task);
  } catch (err) {
    console.error("Update Task Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ✅ Delete Task
export const deleteTask = async (req, res) => {
  try {
    let filter = { _id: req.params.id };
    if (req.user.role !== "admin") filter.assignedTo = req.user._id;

    const task = await Task.findOneAndDelete(filter);

    if (!task) return res.status(404).json({ message: "Task not found or not authorized" });

    // Shift positions after deleted task
    await Task.updateMany({ position: { $gt: task.position } }, { $inc: { position: -1 } });

    // 📩 Notify user about deletion
    const user = await User.findById(task.assignedTo);
    if (user) {
      await emailUtils.sendTaskEmail(
        user.email,
        "Task Deleted",
        `Your task "${task.title}" has been deleted by the admin.`
      );
    }

    res.json({ message: "Task deleted" });
  } catch (err) {
    console.error("Delete Task Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
