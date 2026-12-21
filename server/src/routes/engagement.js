import { Router } from "express";
import { store } from "../store.js";
import { ApiError, asyncHandler } from "../errors.js";

const router = Router();

// GET /api/alerts
router.get("/alerts", (_req, res) => {
  res.json({ alerts: store.listAlerts() });
});

// GET /api/leaderboard
router.get("/leaderboard", (_req, res) => {
  const records = store.listRecords();
  const byPerson = new Map();

  const add = (name, servings, delivered) => {
    const key = String(name || "Community Volunteer").trim();
    if (!key) return;
    const prev = byPerson.get(key) || { name: key, rescues: 0, meals: 0, streakDays: 1 };
    prev.rescues += 1;
    prev.meals += Number(servings) || 0;
    if (delivered) prev.streakDays += 1;
    byPerson.set(key, prev);
  };

  for (const r of records) {
    if (r.claimedByName) {
      add(r.claimedByName, r.servings, r.status === "resolved");
    } else if (r.status === "resolved") {
      add(r.citizenName, r.servings, true);
    }
  }

  const leaders = [...byPerson.values()]
    .sort((a, b) => b.meals - a.meals || b.rescues - a.rescues)
    .slice(0, 6);

  res.json({ leaders });
});

// GET /api/recurring
router.get("/recurring", (_req, res) => {
  res.json({ schedules: store.listRecurring() });
});

// POST /api/recurring
router.post(
  "/recurring",
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const donorName = typeof body.donorName === "string" ? body.donorName.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "Cooked Meals";
    const frequency = typeof body.frequency === "string" ? body.frequency.trim() : "Daily";
    const windowTime = typeof body.windowTime === "string" ? body.windowTime.trim() : "";
    const location = typeof body.location === "string" ? body.location.trim() : "";
    const servings = Number(body.servings) || 30;

    if (!donorName || !windowTime || !location) {
      throw new ApiError(400, "Donor name, time window, and location are required.");
    }

    const item = await store.createRecurring({
      donorName,
      category,
      frequency,
      windowTime,
      location,
      servings,
    });

    res.status(201).json(item);
  }),
);

export default router;
