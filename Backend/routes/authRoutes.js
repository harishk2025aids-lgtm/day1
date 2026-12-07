import bcrypt from "bcrypt";
import express from "express";
import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { users } from "../data/store.js";

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordMinLength = 8;
const passwordMaxBytes = 72;

function createToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be set before using authentication routes.");
  }
  return jwt.sign({}, process.env.JWT_SECRET, { subject: userId, expiresIn: "1h" });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

router.post("/register", async (req, res, next) => {
  const { name, email, password } = req.body || {};
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!cleanName || cleanName.length > 100 || !emailPattern.test(cleanEmail)) {
    return res.status(400).json({ error: "A valid name and email are required." });
  }
  if (
    typeof password !== "string" ||
    password.length < passwordMinLength ||
    Buffer.byteLength(password, "utf8") > passwordMaxBytes
  ) {
    return res.status(400).json({
      error: `Password must be at least ${passwordMinLength} characters and no more than ${passwordMaxBytes} UTF-8 bytes.`,
    });
  }
  if (users.some((user) => user.email === cleanEmail)) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  try {
    const user = {
      id: randomUUID(),
      name: cleanName,
      email: cleanEmail,
      passwordHash: await bcrypt.hash(password, 10),
    };
    users.push(user);
    return res.status(201).json({ token: createToken(user.id), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  const { email, password } = req.body || {};
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!cleanEmail || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    const user = users.find((item) => item.email === cleanEmail);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: "Email or password is incorrect." });
    }
    return res.json({ token: createToken(user.id), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

export default router;
