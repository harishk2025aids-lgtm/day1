import express from "express";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import collegeRoutes from "./routes/collegeRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const app = express();

app.use(express.json());
app.use("/api/students", studentRoutes);
app.use("/api/colleges", collegeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/analytics", analyticsRoutes);

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.env.JWT_SECRET) {
    throw new Error("Set JWT_SECRET before starting the API server.");
  }

  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => {
    console.log(`API server listening on port ${port}`);
  });
}

export default app;