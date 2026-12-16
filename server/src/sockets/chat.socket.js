import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import User from "../models/User.js";
import Message from "../models/Message.js";

export function createChatSocket(httpServer) {
  const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim());

  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"]
    }
  });

  const onlineUsers = new Map();

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required."));

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.sub).select("_id name email");
      if (!user) return next(new Error("Account not found."));

      socket.user = user;
      next();
    } catch {
      next(new Error("Your session is invalid. Please sign in again."));
    }
  });

  io.on("connection", (socket) => {
    const userId = String(socket.user._id);
    socket.join("everyone");

    const activeSockets = onlineUsers.get(userId) || new Set();
    activeSockets.add(socket.id);
    onlineUsers.set(userId, activeSockets);
    io.emit("presence:update", { onlineUserIds: Array.from(onlineUsers.keys()) });

    socket.on("chat:send", async (payload, acknowledge) => {
      try {
        const text = String(payload?.text || "").trim();

        if (!text) {
          return acknowledge?.({ ok: false, message: "Please type a message first." });
        }
        if (text.length > 1000) {
          return acknowledge?.({ ok: false, message: "Messages can contain up to 1,000 characters." });
        }

        const savedMessage = await Message.create({ sender: socket.user._id, text });
        const message = await Message.findById(savedMessage._id)
          .populate("sender", "name email")
          .lean();

        io.to("everyone").emit("chat:new", message);
        acknowledge?.({ ok: true, messageId: String(savedMessage._id) });
      } catch (error) {
        console.error("Socket message error:", error);
        acknowledge?.({ ok: false, message: "Message could not be sent. Please try again." });
      }
    });

    socket.on("disconnect", () => {
      const userSockets = onlineUsers.get(userId);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) onlineUsers.delete(userId);
      }
      io.emit("presence:update", { onlineUserIds: Array.from(onlineUsers.keys()) });
    });
  });

  return io;
}
