import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ message: "Please sign in to continue." });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select("_id name email");

    if (!user) {
      return res.status(401).json({ message: "This account could not be found." });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Your session is invalid or has expired. Please sign in again." });
  }
}
