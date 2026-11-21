import { Router } from "express";
import { store } from "../store.js";
import { CATEGORIES } from "../validators.js";

const router = Router();

// Rough, commonly used planning estimates (shown to users as estimates).
const KG_PER_MEAL = 0.4;
const CO2E_KG_PER_KG_FOOD = 2.5;

export function computeStats() {
  const records = store.listRecords();
  const feedback = store.listFeedback();

  const resolved = records.filter((r) => r.status === "resolved");
  const inProgress = records.filter((r) => r.status === "in_progress");
  const pending = records.filter((r) => r.status === "pending");

  const mealsRescued = resolved.reduce((sum, r) => sum + (r.servings ?? 1), 0);
  const totalSupports = records.reduce((sum, r) => sum + r.supportCount, 0);
  const kgFoodSaved = Math.round(mealsRescued * KG_PER_MEAL);

  // Impact score rewards completed rescues most, then active ones, plus community support.
  const communityImpactScore =
    resolved.length * 10 + inProgress.length * 5 + pending.length + totalSupports * 2;

  const averageRating = feedback.length
    ? Math.round((feedback.reduce((s, f) => s + f.rating, 0) / feedback.length) * 10) / 10
    : 0;

  const byCategory = Object.fromEntries(
    CATEGORIES.map((c) => [c, records.filter((r) => r.category === c).length]),
  );

  return {
    totalTickets: records.length,
    resolvedIssues: resolved.length,
    inProgress: inProgress.length,
    pending: pending.length,
    resolutionRate: records.length ? Math.round((resolved.length / records.length) * 100) : 0,
    communityImpactScore,
    beneficiariesCount: mealsRescued,
    mealsRescued,
    kgFoodSaved,
    co2AvoidedKg: Math.round(kgFoodSaved * CO2E_KG_PER_KG_FOOD),
    totalSupports,
    averageRating,
    feedbackCount: feedback.length,
    byCategory,
  };
}

// GET /api/stats
router.get("/stats", (_req, res) => {
  res.json(computeStats());
});

export default router;
