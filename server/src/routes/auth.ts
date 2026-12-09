import { Router, Response, NextFunction } from "express";
import { z } from "zod";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";
import * as authService from "../services/auth-service";

const registerSchema = z.object({
  name: z.string({ required_error: "Name is required" }).trim().min(1, "Name is required").max(80, "Name must be 80 characters or fewer"),
  email: z.string({ required_error: "Email is required" }).trim().email("Valid email is required"),
  password: z.string({ required_error: "Password is required" }).min(6, "Password must be at least 6 characters"),
});

const loginSchema = z.object({
  email: z.string({ required_error: "Email is required" }).trim().email("Valid email is required"),
  password: z.string({ required_error: "Password is required" }).min(1, "Password is required"),
});

export const authRouter = Router();

authRouter.post("/register", async (req, res: Response, next: NextFunction) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message ?? "Invalid registration input" });
      return;
    }
    const result = await authService.registerUser(parsed.data);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.post("/login", async (req, res: Response, next: NextFunction) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message ?? "Invalid login input" });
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

