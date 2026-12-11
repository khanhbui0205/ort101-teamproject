import { Router, Response, NextFunction } from "express";
import { z } from "zod";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";
import { createRateLimiter } from "../middleware/rate-limit";
import * as authService from "../services/auth-service";

const registerSchema = z.object({
  name: z
    .string("Name is required")
    .trim()
    .min(1, "Name is required")
    .max(80, "Name must be 80 characters or fewer"),
  email: z.string("Email is required").trim().email("Valid email is required"),
  password: z
    .string("Password is required")
    .min(6, "Password must be at least 6 characters")
    .max(72, "Password must be 72 characters or fewer"),
});

const loginSchema = z.object({
  email: z.string("Email is required").trim().email("Valid email is required"),
  password: z.string("Password is required").min(1, "Password is required"),
});

const updateProfileSchema = z.object({
  name: z
    .string("Name is required")
    .trim()
    .min(1, "Name is required")
    .max(80, "Name must be 80 characters or fewer"),
  email: z.string("Email is required").trim().email("Valid email is required"),
});

const changePasswordSchema = z.object({
  currentPassword: z.string("Current password is required").min(1, "Current password is required"),
  newPassword: z
    .string("New password is required")
    .min(6, "New password must be at least 6 characters")
    .max(72, "New password must be 72 characters or fewer"),
});

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX || (process.env.NODE_ENV === "test" ? 1000 : 20)),
});

export const authRouter = Router();

authRouter.post("/register", authLimiter, async (req, res: Response, next: NextFunction) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid registration input" });
      return;
    }
    const result = await authService.registerUser(parsed.data);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.post("/login", authLimiter, async (req, res: Response, next: NextFunction) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid login input" });
      return;
    }
    const result = await authService.loginUser(parsed.data);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.get("/me", requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const user = await authService.getUserProfile(req.user!.id);
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

authRouter.put("/profile", requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid profile input" });
      return;
    }
    const user = await authService.updateUserProfile(req.user!.id, parsed.data);
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

authRouter.put("/password", requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid password input" });
      return;
    }
    await authService.changeUserPassword(req.user!.id, parsed.data);
    res.json({ message: "Password updated successfully" });
  } catch (err) {
    next(err);
  }
});
