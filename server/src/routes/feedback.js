import { Router } from "express";
import { store } from "../store.js";
import { validateFeedback } from "../validators.js";
import { ApiError, asyncHandler } from "../errors.js";

const router = Router();

// GET /api/feedback - latest first (used for the testimonials strip)
router.get("/feedback", (_req, res) => {
  const items = [...store.listFeedback()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ count: items.length, feedback: items });
});

// POST /api/feedback
router.post(
  "/feedback",
  asyncHandler(async (req, res) => {
    const { errors, value } = validateFeedback(req.body);
    if (Object.keys(errors).length) {
      throw new ApiError(400, "Validation failed.", errors);
    }
    const entry = await store.createFeedback(value);
    res.status(201).json(entry);
  }),
);

export default router;
