import { Router, Response, NextFunction } from "express";
import { AppError } from "../errors";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";
import * as ticketsService from "../services/tickets-service";

export const ticketsRouter = Router();

ticketsRouter.get("/", requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const tickets = await ticketsService.listMyTickets(req.user!.id);
    res.json(tickets);
  } catch (err) {
    next(err);
  }
});

ticketsRouter.delete("/:id", requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, "Invalid ticket id");
    }
    const result = await ticketsService.cancelTicket(id, req.user!.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

