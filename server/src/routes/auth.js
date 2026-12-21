import { Router } from "express";
import { store } from "../store.js";
import {
  hashPassword,
  requireAuth,
  sanitizeUser,
  signToken,
  verifyPassword,
} from "../auth.js";
import { validateLogin, validateRegister } from "../validators.js";
import { ApiError, asyncHandler } from "../errors.js";

const router = Router();

// POST /api/auth/register
router.post(
  "/auth/register",
  asyncHandler(async (req, res) => {
    const { errors, value } = validateRegister(req.body);
    if (Object.keys(errors).length) {
      throw new ApiError(400, "Validation failed.", errors);
    }

    if (store.findUserByEmail(value.email)) {
      throw new ApiError(409, "An account with this email already exists.", {
        email: "This email is already registered.",
      });
    }

    const user = await store.createUser({
      name: value.name,
      email: value.email,
      role: value.role,
      organization: value.organization,
      passwordHash: hashPassword(value.password),
    });

    const token = signToken(user);
    res.status(201).json({ token, user: sanitizeUser(user) });
  }),
);

// POST /api/auth/login
router.post(
  "/auth/login",
  asyncHandler(async (req, res) => {
    const { errors, value } = validateLogin(req.body);
    if (Object.keys(errors).length) {
      throw new ApiError(400, "Validation failed.", errors);
    }

    const user = store.findUserByEmail(value.email);
    if (!user || !verifyPassword(value.password, user.passwordHash)) {
      throw new ApiError(401, "Invalid email or password.");
    }

    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  }),
);

// GET /api/auth/me
router.get(
  "/auth/me",
  requireAuth((id) => store.findUserById(id)),
  (req, res) => {
    res.json({ user: sanitizeUser(req.user) });
  },
);

export default router;
