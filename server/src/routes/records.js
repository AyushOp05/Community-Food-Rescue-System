import { Router } from "express";
import { store } from "../store.js";
import { optionalAuth } from "../auth.js";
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
      .sort((a, b) => {
        // Prioritize active listings by soonest expiry so perishable food goes first.
        if (a.status !== "resolved" && b.status === "resolved") return -1;
        if (a.status === "resolved" && b.status !== "resolved") return 1;
        if (a.status !== "resolved" && b.status !== "resolved" && a.expiresAt && b.expiresAt) {
          return a.expiresAt.localeCompare(b.expiresAt);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });

    res.json({ count: records.length, records });
  }),
);

// POST /api/records
router.post(
  "/records",
  optionalAuth((id) => store.findUserById(id)),
  asyncHandler(async (req, res) => {
    const { errors, value } = validateNewRecord(req.body);
    if (Object.keys(errors).length) {
      throw new ApiError(400, "Validation failed.", errors);
    }
    const payload = {
      ...value,
      ...(req.user
        ? { createdByUserId: req.user.id, createdByRole: req.user.role }
        : {}),
    };
    const record = await store.createRecord(payload);
    if (record.category === "Cooked Meals") {
      await store.createAlert(
        `Urgent cooked meal: ${record.title} (${record.servings} servings) posted at ${record.location}.`,
        "urgent",
      );
    }
    res.status(201).json(record);
  }),
);

// PATCH /api/records/:id/status   body: { status?: "...", upvote?: true }
router.patch(
  "/records/:id/status",
  optionalAuth((id) => store.findUserById(id)),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, "Record id must be a positive integer.");

    const current = store.getRecord(id);
    if (!current) throw new ApiError(404, `Record ${id} was not found.`);

    const { errors, patch } = validateStatusPatch(req.body, current);
    if (Object.keys(errors).length) {
      throw new ApiError(400, "Validation failed.", errors);
    }

    if (patch.supportCount !== undefined && req.user) {
      const voters = Array.isArray(current.supportedBy) ? current.supportedBy : [];
      if (voters.includes(req.user.id)) {
        throw new ApiError(409, "You have already supported this listing.");
      }
      patch.supportedBy = [...voters, req.user.id];
    }

    if (patch.status === "in_progress") {
      if (current.status === "in_progress") {
        throw new ApiError(409, "This batch is already claimed by a volunteer.");
      }
      const nowMs = Date.now();
      const etaMins = Number(req.body?.etaMinutes);
      const travelMins = Number.isFinite(etaMins) && etaMins >= 5 && etaMins <= 180 ? etaMins : 30;
      patch.departedAt = new Date(nowMs).toISOString();
      patch.etaAt = new Date(nowMs + travelMins * 60_000).toISOString();
      patch.deliveredAt = null;
      patch.handoffOtp = String(Math.floor(1000 + Math.random() * 9000));
      if (req.user) {
        patch.claimedByUserId = req.user.id;
        patch.claimedByName = req.user.name;
      }
      const place = current.destinationPlaceId ? store.getPlace(current.destinationPlaceId) : null;
      await store.createAlert(
        `${patch.claimedByName || "A volunteer"} claimed "${current.title}" (${current.servings} servings)${place ? ` -> ${place.name}` : ""}.`,
        "departed",
      );
    } else if (patch.status === "resolved") {
      if (current.handoffOtp && req.body?.otp !== undefined && String(req.body.otp).trim() !== current.handoffOtp) {
        throw new ApiError(400, "Invalid 4-digit handoff OTP.", {
          otp: "OTP does not match the pickup handoff code.",
        });
      }
      patch.deliveredAt = new Date().toISOString();
    } else if (patch.status === "pending") {
      patch.claimedByUserId = null;
      patch.claimedByName = null;
      patch.departedAt = null;
      patch.etaAt = null;
      patch.deliveredAt = null;
      patch.handoffOtp = null;
    }

    const updated = await store.updateRecord(id, patch);
    res.json(updated);
  }),
);

export default router;
