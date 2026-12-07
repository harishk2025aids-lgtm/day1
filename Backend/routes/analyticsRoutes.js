import express from "express";
import { colleges, students } from "../data/store.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

router.get("/", requireAuth, (req, res) => {
  const studentAgeCounts = new Map();
  for (const student of students) {
    studentAgeCounts.set(student.age, (studentAgeCounts.get(student.age) || 0) + 1);
  }

  const collegeLocationCounts = new Map();
  for (const college of colleges) {
    collegeLocationCounts.set(
      college.location,
      (collegeLocationCounts.get(college.location) || 0) + 1,
    );
  }

  res.json({
    studentsByAge: [...studentAgeCounts]
      .map(([age, count]) => ({ age, count }))
      .sort((a, b) => a.age - b.age),
    collegesByLocation: [...collegeLocationCounts]
      .map(([location, count]) => ({ location, count }))
      .sort((a, b) => a.location.localeCompare(b.location)),
  });
});

export default router;
