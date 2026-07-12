import { getSocket } from "../socket/socket.js";
import {
    getUsersForSidebarService,
    getMessagesService,
    markMessageAsSeenService,
    sendMessageService,
} from "../services/message.service.js";

export const getUsersForSidebar = async (req, res) => {
    try {
        const { users, unseenMessage } = await getUsersForSidebarService(req.user._id);
        res.json({ success: true, users, unseenMessage });
    } catch (err) {
        res.status(err.statusCode || 500).json({ success: false, error: err.message || "Server error" });
    }
};

export const getMessages = async (req, res) => {
    try {
        const messages = await getMessagesService(req.user._id, req.params.id);

        const { io, userSocketMap } = getSocket();
        const senderSocketId = userSocketMap[String(req.params.id)];
        if (senderSocketId) {
            io.to(senderSocketId).emit("messagesSeen", {
                receiverId: String(req.user._id || req.user.id),
                all: true,
            });
            console.log("[GetMessages] Emitted messagesSeen to sender:", senderSocketId);
        }

        res.json({ success: true, messages });
    } catch (err) {
        res.status(err.statusCode || 500).json({ success: false, message: err.message });
    }
};

export const markMessagesAsseen = async (req, res) => {
    try {
        const message = await markMessageAsSeenService(req.params.id);
        if (message && message.senderId) {
            const { io, userSocketMap } = getSocket();
            const senderSocketId = userSocketMap[String(message.senderId)];
            if (senderSocketId) {
                io.to(senderSocketId).emit("messagesSeen", {
                    messageId: String(message._id),
                    receiverId: String(req.user._id || req.user.id),
                });
                console.log("[MarkSeen] Emitted messagesSeen to sender:", senderSocketId);
            }
        }
        res.json({ success: true, message });
    } catch (err) {
        res.json({ success: false, message: err.message });
    }
};

export const sendMessage = async (req, res) => {
    try {
        const { io, userSocketMap } = getSocket();
        const senderId = String(req.user._id || "");
        const receiverId = String(req.params.id || "");

        const populatedMessage = await sendMessageService(
            senderId,
            receiverId,
            req.body.text || "",
            req.file || null
        );

        console.log("[SendMessage] senderId:", senderId, "receiverId:", receiverId);
        console.log("[SendMessage] userSocketMap keys:", Object.keys(userSocketMap));

        const receiverSocketId = userSocketMap[receiverId];
        console.log("[SendMessage] receiverSocketId:", receiverSocketId || "NOT FOUND");
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", populatedMessage);
            console.log("[SendMessage] Emitted newMessage to receiver:", receiverSocketId);
        }

        const senderSocketId = userSocketMap[senderId];
        if (senderSocketId && senderSocketId !== receiverSocketId) {
            io.to(senderSocketId).emit("newMessage", populatedMessage);
            console.log("[SendMessage] Emitted newMessage to sender:", senderSocketId);
        }

        res.json({ success: true, message: populatedMessage });
    } catch (err) {
        res.status(err.statusCode || 500).json({ success: false, message: err.message });
    }
};
