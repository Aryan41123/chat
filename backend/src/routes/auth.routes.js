import express from "express";
import multer from "multer";
import { signup, login, checkAuth, updateProfile } from "../controllers/auth.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const authRouter = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

authRouter.post("/signup", signup);
authRouter.post("/login", login);
authRouter.get("/checkAuth", authMiddleware, checkAuth);
authRouter.put("/updateProfile", authMiddleware, upload.single("profilePic"), updateProfile);

export default authRouter;
