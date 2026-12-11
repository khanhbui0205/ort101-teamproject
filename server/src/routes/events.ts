import { Router, Response, NextFunction } from "express";
import { z } from "zod";
import { AppError } from "../errors";
import { AuthenticatedRequest, optionalAuth, requireAuth } from "../middleware/auth";
import * as eventsService from "../services/events-service";
import * as rsvpService from "../services/rsvp-service";
import * as ticketsService from "../services/tickets-service";

export const EVENT_CATEGORIES = ["Tech", "Music", "Sports", "Volunteer", "Academic"] as const;

const createEventSchema = z.object({
  title: z
    .string("Title is required")
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be 120 characters or fewer"),
  description: z
    .string("Description is required")
    .trim()
    .min(1, "Description is required")
    .max(1000, "Description must be 1000 characters or fewer"),
  category: z.enum(EVENT_CATEGORIES, {
    message: "Category must be one of Tech, Music, Sports, Volunteer, Academic",
  }),
  location: z
    .string("Location is required")
    .trim()
    .min(1, "Location is required")
    .max(120, "Location must be 120 characters or fewer"),
  eventDate: z.string("Event date is required").refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Event date must be a valid ISO date",
  }),
  capacity: z.coerce
    .number("Capacity must be a number")
    .int("Capacity must be an integer")
    .min(1, "Capacity must be at least 1")
    .max(5000, "Capacity cannot exceed 5000"),
  imageUrl: z
    .string()
    .trim()
    .max(500, "Image URL must be 500 characters or fewer")
    .refine((val) => val === "" || /^https?:\/\/.+/.test(val), {
      message: "Image URL must start with http:// or https://",
    })
    .optional()
    .nullable()
    .transform((val) => (val === "" ? null : val)),
});

const updateEventSchema = createEventSchema.partial().refine((obj) => Object.keys(obj).length > 0, {
  message: "At least one field is required for update",
});

const listEventsQuerySchema = z.object({
  q: z.string().trim().optional(),
  category: z
    .enum(EVENT_CATEGORIES, {
      message: "Category must be one of Tech, Music, Sports, Volunteer, Academic",
    })
    .optional(),
  upcoming: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => val === "true"),
  scope: z
    .enum(["all", "mine", "rsvped"], {
      message: "Scope must be one of all, mine, rsvped",
    })
    .optional(),
});

function parseId(raw: string | string[] | undefined): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid event id");
  }
  return id;
}

const bookTicketsSchema = z.object({
  attendeeName: z
    .string("Full name is required")
    .trim()
    .min(1, "Full name is required")
    .max(80, "Full name must be 80 characters or fewer"),
  attendeeEmail: z.string("Email is required").trim().email("Valid email is required"),
  quantity: z.coerce
    .number("Quantity must be a number")
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(10, "You can book at most 10 tickets per order"),
});

export const eventsRouter = Router();

eventsRouter.get("/", optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const rawCategory =
      typeof req.query.category === "string" && req.query.category.trim() !== ""
        ? req.query.category.trim()
        : undefined;
    const rawUpcoming =
      typeof req.query.upcoming === "string" && req.query.upcoming.trim() !== ""
        ? req.query.upcoming.trim()
        : undefined;
    const rawScope =
      typeof req.query.scope === "string" && req.query.scope.trim() !== ""
        ? req.query.scope.trim()
        : undefined;

    const parsed = listEventsQuerySchema.safeParse({
      q: typeof req.query.q === "string" ? req.query.q : undefined,
      category: rawCategory,
      upcoming: rawUpcoming,
      scope: rawScope,
    });

    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid filter query" });
      return;
    }

    if ((parsed.data.scope === "mine" || parsed.data.scope === "rsvped") && !req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    const events = await eventsService.listEvents(parsed.data, req.user?.id);
    res.json(events);
  } catch (err) {
    next(err);
  }
});

eventsRouter.get("/:id", optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseId(req.params.id);
    const event = await eventsService.getEventById(id, req.user?.id);
    res.json(event);
  } catch (err) {
    next(err);
  }
});

eventsRouter.post("/", requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid event payload" });
      return;
    }
    const created = await eventsService.createEvent(parsed.data, req.user!.id);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

eventsRouter.put("/:id", requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseId(req.params.id);
    const parsed = updateEventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid event payload" });
      return;
    }
    const updated = await eventsService.updateEvent(id, parsed.data, req.user!.id);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

eventsRouter.delete("/:id", requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseId(req.params.id);
    await eventsService.deleteEvent(id, req.user!.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

eventsRouter.post("/:id/rsvp", requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseId(req.params.id);
    const summary = await rsvpService.rsvpToEvent(id, req.user!.id);
    res.status(201).json(summary);
  } catch (err) {
    next(err);
  }
});

eventsRouter.delete("/:id/rsvp", requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseId(req.params.id);
    const summary = await rsvpService.cancelRsvp(id, req.user!.id);
    res.json(summary);
  } catch (err) {
    next(err);
  }
});

eventsRouter.get("/:id/tickets", requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseId(req.params.id);
    const tickets = await ticketsService.listEventTicketsForUser(id, req.user!.id);
    res.json(tickets);
  } catch (err) {
    next(err);
  }
});

eventsRouter.post("/:id/tickets", requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseId(req.params.id);
    const parsed = bookTicketsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid booking input" });
      return;
    }
    const result = await ticketsService.bookTickets(id, req.user!.id, parsed.data);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});
