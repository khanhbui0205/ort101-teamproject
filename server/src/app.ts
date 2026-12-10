import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import { AppError } from "./errors";
import { authRouter } from "./routes/auth";
import { eventsRouter } from "./routes/events";

export function createApp() {
  const app = express();

  app.use(helmet());
  const allowedOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";
  app.use(cors({ origin: allowedOrigin }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/events", eventsRouter);

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    console.error("Unhandled server error:", err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

export const app = createApp();

