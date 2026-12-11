import crypto from "node:crypto";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import { getAllowedOrigins } from "./config/env";
import { AppError } from "./errors";
import { logger } from "./logger";
import { prisma } from "./prisma";
import { authRouter } from "./routes/auth";
import { eventsRouter } from "./routes/events";
import { ticketsRouter } from "./routes/tickets";
import { uploadsRouter } from "./routes/uploads";

interface RequestWithId extends Request {
  requestId?: string;
}

export function createApp() {
  const app = express();

  app.use(helmet());
  const allowedOrigins = getAllowedOrigins();
  app.use(
    cors({
      origin(origin, callback) {
        const normalized = origin?.replace(/\/$/, "");
        if (!normalized || allowedOrigins.includes(normalized)) {
          callback(null, true);
          return;
        }
        callback(new AppError(403, "Origin not allowed by CORS"));
      },
    })
  );
  app.use(express.json({ limit: "100kb" }));

  app.use((req: RequestWithId, res: Response, next: NextFunction) => {
    const requestId = req.header("x-request-id") || crypto.randomUUID();
    req.requestId = requestId;
    res.setHeader("X-Request-Id", requestId);
    const startNs = process.hrtime.bigint();

    res.on("finish", () => {
      const durationMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
      logger.info({
        requestId,
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
      });
    });

    next();
  });

  async function healthHandler(_req: Request, res: Response) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: "ok", db: "ok" });
    } catch (err) {
      logger.error({ err }, "Health check failed");
      res.status(503).json({ status: "error", db: "unreachable" });
    }
  }

  app.get("/health", healthHandler);
  app.get("/api/health", healthHandler);

  app.use("/api/auth", authRouter);
  app.use("/api/events", eventsRouter);
  app.use("/api/tickets", ticketsRouter);
  app.use("/api/uploads", uploadsRouter);

  app.use((err: unknown, req: RequestWithId, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    const requestId = req.requestId || "unknown";
    logger.error({ err, requestId, method: req.method, path: req.originalUrl }, "Unhandled server error");
    res.status(500).json({ error: "Internal server error", requestId });
  });

  return app;
}

export const app = createApp();
