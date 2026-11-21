import { Router } from "express";
import { store } from "../store.js";
import {
  CATEGORIES,
  STATUSES,
  validateNewRecord,
  validateStatusPatch,
} from "../validators.js";
import { ApiError, asyncHandler } from "../errors.js";

const router = Router();

// GET /api/records?status=pending&category=Bakery&q=rice
router.get(
  "/records",
  asyncHandler(async (req, res) => {
    const { status, category, q } = req.query;

    if (status !== undefined && !STATUSES.includes(status)) {
      throw new ApiError(400, `Invalid status filter. Use one of: ${STATUSES.join(", ")}.`);
    }
    if (category !== undefined && !CATEGORIES.includes(category)) {
      throw new ApiError(400, `Invalid category filter. Use one of: ${CATEGORIES.join(", ")}.`);
    }

    const needle = typeof q === "string" ? q.trim().toLowerCase() : "";

    const records = store
      .listRecords()
      .filter((r) => (status ? r.status === status : true))
      .filter((r) => (category ? r.category === category : true))
      .filter((r) =>
        needle
          ? [r.title, r.description, r.location, r.citizenName]
              .join(" ")
              .toLowerCase()
              .includes(needle)
          : true,
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    res.json({ count: records.length, records });
  }),
);

// POST /api/records
router.post(
  "/records",
  asyncHandler(async (req, res) => {
    const { errors, value } = validateNewRecord(req.body);
    if (Object.keys(errors).length) {
      throw new ApiError(400, "Validation failed.", errors);
    }
    const record = await store.createRecord(value);
    res.status(201).json(record);
  }),
);

// PATCH /api/records/:id/status   body: { status?: "...", upvote?: true }
router.patch(
  "/records/:id/status",
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, "Record id must be a positive integer.");

    const current = store.getRecord(id);
    if (!current) throw new ApiError(404, `Record ${id} was not found.`);

    const { errors, patch } = validateStatusPatch(req.body, current);
    if (Object.keys(errors).length) {
      throw new ApiError(400, "Validation failed.", errors);
    }

    const updated = await store.updateRecord(id, patch);
    res.json(updated);
  }),
);

export default router;
