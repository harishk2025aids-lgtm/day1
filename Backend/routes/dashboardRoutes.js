import express from "express";
import { colleges, students } from "../data/store.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

router.get("/", requireAuth, (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
    },
    stats: {
      totalStudents: students.length,
      totalColleges: colleges.length,
    },
  });
});

export default router;
