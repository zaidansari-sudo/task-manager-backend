import express from "express";
import User from "../models/userModel.js";
import Task from "../models/taskModel.js";
import { protect, admin } from "../middleware/authMiddleware.js";
import { deleteUser } from "../controllers/userController.js";

const router = express.Router();

// ✅ GET all users (admin only)
router.get("/", protect, admin, async (req, res) => {
  try {
    const users = await User.find().sort({ position: 1 }); // sort by drag-drop order
    res.status(200).json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

// Admin can reorder users
router.patch("/reorder", protect, admin, async (req, res) => {
  try {
    const { userOrder } = req.body; // Array of user IDs in new order
    const updatePromises = userOrder.map((id, index) =>
      User.findByIdAndUpdate(id, { position: index })
    );
    await Promise.all(updatePromises);
    res.json({ message: "Users reordered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to reorder users" });
  }
});

// ✅ DELETE user (admin only)
router.delete("/:id", protect, admin, deleteUser);

export default router;
