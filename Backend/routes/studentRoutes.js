import express from "express";
import { students } from "../data/store.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.json(students);
});

router.post("/", (req, res) => {
  const { name, age, email } = req.body ?? {};
  if (
    typeof name !== "string" ||
    !name.trim() ||
    !Number.isInteger(age) ||
    age < 0 ||
    typeof email !== "string" ||
    !email.trim()
  ) {
    return res.status(400).json({ error: "Name, a valid age, and email are required." });
  }

  const student = {
    name: name.trim(),
    age,
    email: email.trim(),
  };
  students.push(student);
  return res.status(201).json(student);
});

export default router;