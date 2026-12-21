import { Router } from "express";
import { store } from "../store.js";
import { validateNewPlace } from "../validators.js";
import { ApiError, asyncHandler } from "../errors.js";
import { optionalAuth } from "../auth.js";

const router = Router();

// GET /api/places
router.get("/places", (_req, res) => {
  res.json({ places: store.listPlaces() });
});

// POST /api/places
router.post(
  "/places",
  optionalAuth((id) => store.findUserById(id)),
  asyncHandler(async (req, res) => {
    const { errors, value } = validateNewPlace(req.body);
    if (Object.keys(errors).length) {
      throw new ApiError(400, "Validation failed.", errors);
    }
    const place = await store.createPlace({
      ...value,
      ...(req.user ? { createdByUserId: req.user.id } : {}),
    });
    res.status(201).json(place);
  }),
);

export default router;
