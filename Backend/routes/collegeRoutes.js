import express from "express";
import { colleges } from "../data/store.js";

const router = express.Router();

function hasMissingFields(...fields) {
  return fields.some((field) => typeof field !== "string" || !field.trim());
}

router.get("/", (req, res) => {
  res.json(colleges);
});

router.post("/", (req, res) => {
  const { name, location } = req.body || {};
  if (hasMissingFields(name, location)) {
    return res.status(400).json({ error: "Name and location are required." });
  }

  const college = { name: name.trim(), location: location.trim() };
  colleges.push(college);
  return res.status(201).json(college);
});

router.put("/:name", (req, res) => {
  const { name } = req.params;
  const { location } = req.body || {};
  if (hasMissingFields(name, location)) {
    return res.status(400).json({ error: "Name and location are required." });
  }

  const cleanName = name.trim();
  const collegeIndex = colleges.findIndex((college) => college.name === cleanName);
  if (collegeIndex === -1) {
    return res.status(404).json({ error: "College not found." });
  }

  colleges[collegeIndex] = { name: cleanName, location: location.trim() };
  return res.json(colleges[collegeIndex]);
});

router.delete("/:name", (req, res) => {
  const { name } = req.params;
  if (hasMissingFields(name)) {
    return res.status(400).json({ error: "Name is required." });
  }

  const collegeIndex = colleges.findIndex((college) => college.name === name.trim());
  if (collegeIndex === -1) {
    return res.status(404).json({ error: "College not found." });
  }

  colleges.splice(collegeIndex, 1);
  return res.status(204).end();
});

export default router;
