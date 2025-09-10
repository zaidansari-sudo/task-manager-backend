import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    status: { type: String, default: "Pending" },
    priority: { type: String, default: "Medium" },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    dueDate: { type: Date },
    position: { type: Number, default: 0 }, // drag-and-drop order
  },
  { timestamps: true }
);

const Task = mongoose.model("Task", taskSchema);

export default Task;
