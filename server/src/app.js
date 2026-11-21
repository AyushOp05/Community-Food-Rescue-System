import express from "express";
import cors from "cors";
import morgan from "morgan";
import healthRoutes from "./routes/health.js";
import recordRoutes from "./routes/records.js";
import statsRoutes from "./routes/stats.js";
import feedbackRoutes from "./routes/feedback.js";
import { errorHandler, notFound } from "./errors.js";

// Origins allowed to call this API. Override with CLIENT_ORIGIN="https://a.com,https://b.com".
const allowedOrigins = (
  process.env.CLIENT_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(
    cors({
      origin(origin, cb) {
        // No Origin header = curl / server-to-server / same-origin: allow.
        if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
        cb(null, false);
      },
      methods: ["GET", "POST", "PATCH", "OPTIONS"],
      allowedHeaders: ["Content-Type"],
    }),
  );
  app.use(express.json({ limit: "100kb" }));
  app.use(morgan("dev"));

  app.use("/api", healthRoutes);
  app.use("/api", recordRoutes);
  app.use("/api", statsRoutes);
  app.use("/api", feedbackRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
