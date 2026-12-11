import crypto from "node:crypto";
import { Router, Response, NextFunction } from "express";
import { AppError } from "../errors";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";

export const uploadsRouter = Router();

const UPLOAD_FOLDER = "campus-event-hub";

uploadsRouter.post(
  "/cloudinary-signature",
  requireAuth,
  (_req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
      const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
      const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

      if (!cloudName || !apiKey || !apiSecret) {
        throw new AppError(
          503,
          "Cloudinary upload is not configured on the server (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET required)."
        );
      }

      const timestamp = Math.floor(Date.now() / 1000);
      const paramsToSign = `folder=${UPLOAD_FOLDER}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

      res.json({
        signature,
        timestamp,
        apiKey,
        cloudName,
        folder: UPLOAD_FOLDER,
      });
    } catch (err) {
      next(err);
    }
  }
);

