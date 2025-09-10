import User from "../models/userModel.js";
import Task from "../models/taskModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Mail from "../utils/email.js";

// ✅ Register function (unchanged)
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({ name, email, password: hashedPassword, role });
    await user.save();

    await Mail.sendEmail({
      to: email,
      subject: "WELCOME TO TASK MANAGER",
      text: "Thanks for Signing Up"
    });

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Get all admins (unchanged)
const getallAdmins = async (req, res) => {
  try {
    const admins = await User.find({ role: "admin" });
    if (!admins || admins.length === 0) {
      return res.status(404).json({ message: "No admins found" });
    }
    res.status(200).json(admins);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔹 Updated Login function (persistent login & single user)
const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(400).json({ message: "Invalid credentials" });

    // Role validation
    if (user.role !== role) {
      return res.status(403).json({ message: "Invalid role selection for this account" });
    }

    // 🔹 Prevent multiple users from logging in at the same time
    const activeUser = await User.findOne({ isLoggedIn: true });
    if (activeUser && activeUser.email !== email) {
      return res.status(403).json({ message: "Another user is already logged in" });
    }

    // 🔹 Generate token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // 🔹 Update user login status
    user.isLoggedIn = true;
    user.activeToken = token;
    await user.save();

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔹 Logout function (new)
const logout = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(400).json({ message: "No token provided" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isLoggedIn = false;
    user.activeToken = null;
    await user.save();

    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Delete user + tasks (unchanged)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await Task.deleteMany({ assignedTo: id });

    res.json({ message: "User and all assigned tasks deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { register, login, logout, getallAdmins, deleteUser };
