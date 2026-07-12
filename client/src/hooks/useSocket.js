import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";
import { CONFIG } from "../constants/config.js";
import { useAuth } from "../context/AuthContext.jsx";

export const useSocket = () => {
  const { user, isAuthenticated } = useAuth();
  const socketRef = useRef(null);
  const [socketInstance, setSocketInstance] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState({}); // { [userId]: boolean }

  // Connect & disconnect lifecycle
  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!isAuthenticated || !userId) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setSocketInstance(null);
        setIsConnected(false);
      }
      return;
    }

    // Initialize socket connection with query userId
    const socket = io(CONFIG.SOCKET_URL, {
      query: {
        userId: String(userId),
      },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;
    setSocketInstance(socket);

    socket.on("connect", () => {
      setIsConnected(true);
      socket.emit("join", String(userId));
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    // Listeners for online status
    socket.on("getOnlineUsers", (users) => {
      setOnlineUsers(users || []);
    });

    socket.on("online_users", (users) => {
      setOnlineUsers(users || []);
    });

    // Listeners for typing status
    socket.on("typing", ({ senderId }) => {
      const myId = user?._id || user?.id;
      if (senderId && String(senderId) !== String(myId)) {
        setTypingUsers((prev) => ({ ...prev, [senderId]: true }));
      }
    });

    socket.on("stop_typing", ({ senderId }) => {
      if (senderId) {
        setTypingUsers((prev) => {
          const updated = { ...prev };
          delete updated[senderId];
          return updated;
        });
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setSocketInstance(null);
      setIsConnected(false);
    };
  }, [isAuthenticated, user?._id, user?.id]);

  // Reusable emitter
  const emit = useCallback((event, data) => {
    const s = socketRef.current || socketInstance;
    if (s && s.connected) {
      s.emit(event, data);
    }
  }, [socketInstance]);

  // Reusable listener subscriber with cleanup
  const subscribe = useCallback((event, callback) => {
    const s = socketRef.current || socketInstance;
    if (!s) return () => {};

    s.on(event, callback);

    return () => {
      s.off(event, callback);
    };
  }, [socketInstance]);

  // Emit typing
  const emitTyping = useCallback((receiverId) => {
    const userId = user?._id || user?.id;
    if (userId && receiverId) {
      emit("typing", { senderId: String(userId), receiverId: String(receiverId) });
    }
  }, [emit, user?._id, user?.id]);

  // Emit stop typing
  const emitStopTyping = useCallback((receiverId) => {
    const userId = user?._id || user?.id;
    if (userId && receiverId) {
      emit("stop_typing", { senderId: String(userId), receiverId: String(receiverId) });
    }
  }, [emit, user?._id, user?.id]);

  // Emit send message over socket
  const emitSendMessage = useCallback((messageData) => {
    emit("send_message", messageData);
  }, [emit]);

  return {
    socket: socketInstance || socketRef.current,
    isConnected,
    onlineUsers,
    typingUsers,
    emit,
    subscribe,
    emitTyping,
    emitStopTyping,
    emitSendMessage,
  };
};

export default useSocket;
