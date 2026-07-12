import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";
import { getBaseUrl } from "../constants/config.js";
import { useAuth } from "./AuthContext.jsx";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const socketRef = useRef(null);
  const userIdRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [lastMessage, setLastMessage] = useState(null);
  const [typingData, setTypingData] = useState(null);
  const [seenEvent, setSeenEvent] = useState(null);

  const connectSocket = useCallback(() => {
    const userId = userIdRef.current;
    if (!userId) return;
    if (socketRef.current) return;

    const socketUrl = getBaseUrl();
    console.log("[Socket] Creating connection to:", socketUrl, "userId:", userId);

    const socket = io(socketUrl, {
      query: { userId: String(userId) },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("[Socket] CONNECTED! id:", socket.id);
      setIsConnected(true);
    });

    socket.on("disconnect", (reason) => {
      console.log("[Socket] DISCONNECTED:", reason);
      setIsConnected(false);
    });

    socket.on("connect_error", (err) => {
      console.log("[Socket] Connection error:", err.message);
    });

    socket.on("getOnlineUsers", (users) => {
      setOnlineUsers(users || []);
    });

    socket.on("online_users", (users) => {
      setOnlineUsers(users || []);
    });

    socket.on("newMessage", (msg) => {
      console.log("[Socket] >>> newMessage received:", msg?._id);
      if (msg && msg._id) {
        setLastMessage({ ...msg, _ts: Date.now() });
      }
    });

    socket.on("receive_message", (msg) => {
      console.log("[Socket] >>> receive_message received:", msg?._id);
      if (msg && msg._id) {
        setLastMessage({ ...msg, _ts: Date.now() });
      }
    });

    socket.on("typing", (data) => {
      setTypingData({ ...data, type: "typing", _ts: Date.now() });
    });

    socket.on("stop_typing", (data) => {
      setTypingData({ ...data, type: "stop_typing", _ts: Date.now() });
    });

    socket.on("messagesSeen", (data) => {
      console.log("[Socket] >>> messagesSeen received:", data);
      setSeenEvent({ ...data, _ts: Date.now() });
    });
  }, []);

  const disconnectSocket = useCallback(() => {
    if (socketRef.current) {
      console.log("[Socket] Manual disconnect");
      socketRef.current.removeAllListeners();
      socketRef.current.disconnect();
      socketRef.current = null;
      setIsConnected(false);
      setOnlineUsers([]);
      setSeenEvent(null);
    }
  }, []);

  useEffect(() => {
    const userId = user?._id || user?.id || null;
    userIdRef.current = userId;

    if (isAuthenticated && userId && !socketRef.current) {
      connectSocket();
    }

    if (!isAuthenticated || !userId) {
      disconnectSocket();
    }
  }, [isAuthenticated, user?._id, user?.id, connectSocket, disconnectSocket]);

  // Cleanup only on true unmount (app close)
  useEffect(() => {
    return () => {
      disconnectSocket();
    };
  }, []);

  const emitEvent = useCallback((event, data) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit(event, data);
    }
  }, []);

  const value = {
    isConnected,
    onlineUsers,
    lastMessage,
    typingData,
    seenEvent,
    emitEvent,
    getUserId: useCallback(() => userIdRef.current, []),
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocketContext = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocketContext must be used within a SocketProvider");
  }
  return context;
};

export default SocketContext;
