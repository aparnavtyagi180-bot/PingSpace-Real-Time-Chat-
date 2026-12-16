import "dotenv/config";
import http from "node:http";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import { createChatSocket } from "./sockets/chat.socket.js";

const app = express();
const httpServer = http.createServer(app);
const port = Number(process.env.PORT) || 5000;
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
  throw new Error("Set JWT_SECRET in server/.env to a random string of at least 24 characters.");
}

app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "20kb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many requests. Please try again later." }
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", name: "PingSpace API" });
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api", chatRoutes);

app.use((error, _req, res, _next) => {
  console.error("Unhandled server error:", error);
  res.status(500).json({ message: "Something went wrong on the server." });
});

createChatSocket(httpServer);

try {
  await connectDB();
  httpServer.listen(port, () => {
    console.log(`API and Socket.IO server running at http://localhost:${port}`);
  });
} catch (error) {
  console.error("Server startup failed:", error.message);
  process.exit(1);
}
