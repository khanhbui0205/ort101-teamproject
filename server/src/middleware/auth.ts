import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors";
import { AuthUser, verifyAuthToken } from "../services/auth-service";

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

function extractBearerToken(headerValue: string | undefined): string | null {
  if (!headerValue) return null;
  const [scheme, token] = headerValue.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
}

export function requireAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const token = extractBearerToken(req.headers.authorization);
  if (!token) {
    next(new AppError(401, "Authentication required"));
    return;
  }
  try {
    req.user = verifyAuthToken(token);
    next();
  } catch (err) {
    next(err);
  }
}

export function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const token = extractBearerToken(req.headers.authorization);
  if (token) {
    try {
      req.user = verifyAuthToken(token);
    } catch {
      // Guests with stale tokens still browse public routes without failing.
    }
  }
  next();
}

