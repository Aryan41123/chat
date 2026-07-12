import express from "express";
import multer from "multer";
import authMiddleware from "../middleware/auth.middleware.js";
import {
    getMessages,
    getUsersForSidebar,
    markMessagesAsseen,
    sendMessage,
} from "../controllers/message.controller.js";

const upload = multer({ storage: multer.memoryStorage() });

const messageRouter = express.Router();

messageRouter.get("/users", authMiddleware, getUsersForSidebar);
messageRouter.get("/:id", authMiddleware, getMessages);
messageRouter.get("/mark/:id", authMiddleware, markMessagesAsseen);
messageRouter.post("/:id", authMiddleware, upload.single("image"), sendMessage);

export default messageRouter;
