import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import aiRoutes from "./routes/aiRoutes.js";
import { aiRateLimiter } from "./middleware/rateLimiter.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.set("trust proxy", "loopback");
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  }),
);
app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/ai", aiRateLimiter, aiRoutes);
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found." });
});
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Chatbot API listening on http://localhost:${port}`);
});

