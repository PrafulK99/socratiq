import "dotenv/config";
import express from "express";
import cors from "cors";
import chatRoutes from "./routes/chat.routes";
import analyzeRoutes from "./routes/analyze.routes";
import healthRoutes from "./routes/health.routes";
import sessionRoutes from "./routes/session";
import topicsRoutes from "./routes/topics.routes";
import progressRoutes from "./routes/progress.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import assessmentRoutes from "./routes/assessment.routes";
import authRoutes from "./routes/auth.routes";
import hintRoutes from "./routes/hint.routes";
import { errorMiddleware } from "./middleware/error.middleware";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/health", healthRoutes);
app.use("/topics", topicsRoutes);
app.use("/chat", chatRoutes);
app.use("/api/chat", chatRoutes);
app.use("/analyze", analyzeRoutes);
app.use("/progress", progressRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/assessment", assessmentRoutes);
app.use("/session", sessionRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/hint", hintRoutes);

app.get("/", (_req, res) => {
  res.send("Socratiq Backend Running");
});

app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
