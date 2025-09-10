import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: "user" },
    position: { type: Number, default: 0 }, 
    isLoggedIn: { type: Boolean, default: false }, // tracks if user is logged in
    activeToken: { type: String, default: null },  // tracks JWT token
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
