import { Router } from "express";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/messages", async (req, res) => {
  try {
    const requestedLimit = Number.parseInt(req.query.limit, 10) || 50;
    const limit = Math.min(Math.max(requestedLimit, 1), 100);

    const messages = await Message.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("sender", "name email")
      .lean();

    res.json({ messages: messages.reverse() });
  } catch (error) {
    console.error("Message history error:", error);
    res.status(500).json({ message: "Could not load message history." });
  }
});

router.get("/users", async (req, res) => {
  try {
    const users = await User.find()
      .select("_id name email")
      .sort({ name: 1 })
      .limit(100)
      .lean();

    res.json({ users });
  } catch (error) {
    console.error("Users list error:", error);
    res.status(500).json({ message: "Could not load the members list." });
  }
});

export default router;
