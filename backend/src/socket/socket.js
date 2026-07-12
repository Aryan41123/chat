import { Server } from "socket.io";

export let io;
export const userSocketMap = {};

export const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: { origin: "*" },
    });

    io.on("connection", (socket) => {
        const rawId = socket.handshake.query.userId;
        const userId = rawId && rawId !== "undefined" ? String(rawId) : null;
        console.log("User Connected:", userId, "| Socket ID:", socket.id);

        if (userId) {
            if (userSocketMap[userId]) {
                const oldSocketId = userSocketMap[userId];
                io.sockets.sockets.get(oldSocketId)?.disconnect(true);
            }

            userSocketMap[userId] = socket.id;
            socket.userId = userId;

            io.emit("getOnlineUsers", Object.keys(userSocketMap));
        }

        socket.on("typing", ({ receiverId, senderId }) => {
            const receiverSocketId = userSocketMap[String(receiverId)];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("typing", { senderId: String(senderId || socket.userId) });
            }
        });

        socket.on("stop_typing", ({ receiverId, senderId }) => {
            const receiverSocketId = userSocketMap[String(receiverId)];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("stop_typing", { senderId: String(senderId || socket.userId) });
            }
        });

        socket.on("markSeen", ({ senderId, receiverId, messageId }) => {
            const senderSocketId = userSocketMap[String(senderId)];
            if (senderSocketId) {
                io.to(senderSocketId).emit("messagesSeen", {
                    messageId: messageId ? String(messageId) : undefined,
                    receiverId: String(receiverId || socket.userId),
                    all: !messageId,
                });
            }
        });

        socket.on("disconnect", () => {
            if (socket.userId) {
                delete userSocketMap[socket.userId];
            }
            console.log(`User disconnected: ${socket.userId}`);
            io.emit("getOnlineUsers", Object.keys(userSocketMap));
        });
    });

    return io;
};

export const getSocket = () => ({ io, userSocketMap });
