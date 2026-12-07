import jwt from "jsonwebtoken";
import { users } from "../data/store.js";

export default function requireAuth(req, res, next) {
  const authorization = req.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";

  if (!token) {
    return res.status(401).json({ error: "Authentication is required." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = users.find((item) => item.id === payload.sub);
    if (!user) {
      return res.status(401).json({ error: "Invalid authentication token." });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid authentication token." });
  }
}
