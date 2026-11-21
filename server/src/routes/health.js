import { Router } from "express";
import { CATEGORIES, STATUSES } from "../validators.js";

const router = Router();

// GET /api/health
router.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "community-food-rescue-api",
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// GET /api/meta - lets the client share the server's allowed values
router.get("/meta", (_req, res) => {
  res.json({ categories: CATEGORIES, statuses: STATUSES });
});

export default router;
