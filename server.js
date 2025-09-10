import express from "express";
import dotenv from "dotenv";
import connectDB from "./db.js";
import cors from "cors";

dotenv.config();

import authRoutes from "./routes/auth.route.js";
import taskRoutes from "./routes/taskRoutes.js";
import userRoutes from "./routes/users.js";
import contactRoutes from "./routes/contactRoutes.js";




connectDB();

const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);
app.use("/api/contact", contactRoutes);

// Root Endpoint
app.get("/", (req, res) => {
  res.send("API is running");
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
