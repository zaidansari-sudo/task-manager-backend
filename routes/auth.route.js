import express from "express";
import { register, login,getallAdmins, logout } from "../controllers/authControllers.js";

const router = express.Router();

router.post("/register", register);
router.get("/getadmins",getallAdmins)
router.post("/login", login);
router.post("/logout",logout);

export default router;
