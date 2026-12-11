import { prisma } from "../prisma";
import { AppError } from "../errors";

export interface EventInput {
  title: string;
  description: string;
  category: string;
  location: string;
  eventDate: string;
  capacity: number;
  imageUrl?: string | null;
}

export type EventUpdateInput = Partial<EventInput>;

export interface EventListFilters {
  q?: string;
  category?: string;
  upcoming?: boolean;
  scope?: "all" | "mine" | "rsvped";
}

const eventInclude = {
  organizer: {
    select: {
      id: true,
      name: true,
    },
  },
  rsvps: {
    select: {
      userId: true,
    },
  },
  tickets: {
    select: {
      userId: true,
    },
  },
};

type EventWithRelations = Awaited<ReturnType<typeof prisma.event.findFirst<{ include: typeof eventInclude }>>>;

function formatEvent(event: NonNullable<EventWithRelations>, requesterId?: number) {
  const { rsvps, tickets, ...rest } = event;
  return {
    ...rest,
    rsvpCount: rsvps.length + tickets.length,
    hasRsvped:
      requesterId !== undefined
        ? rsvps.some((r) => r.userId === requesterId) ||
          tickets.some((t) => t.userId === requesterId)
        : false,
  };
}

export async function listEvents(filters: EventListFilters = {}, requesterId?: number) {
  const where: {
    category?: string;
    eventDate?: { gte: Date };
    organizerId?: number;
    OR?: Array<{ rsvps?: { some: { userId: number } }; tickets?: { some: { userId: number } } }>;
  } = {};

  if (filters.category) {
    where.category = filters.category;
  }
  if (filters.upcoming) {
    where.eventDate = { gte: new Date() };
  }
  if (filters.scope === "mine" && requesterId !== undefined) {
    where.organizerId = requesterId;
  }
  if (filters.scope === "rsvped" && requesterId !== undefined) {
    where.OR = [
      { rsvps: { some: { userId: requesterId } } },
      { tickets: { some: { userId: requesterId } } },
    ];
  }

  const events = await prisma.event.findMany({
    where,
    include: eventInclude,
    orderBy: { eventDate: "asc" },
  });

  const query = filters.q?.trim().toLowerCase();
  const filtered = !query
    ? events
    : events.filter(
        (event) =>
          event.title.toLowerCase().includes(query) ||
          event.description.toLowerCase().includes(query) ||
          event.location.toLowerCase().includes(query)
      );

  return filtered.map((event) => formatEvent(event, requesterId));
}

export async function getEventById(id: number, requesterId?: number) {
  const event = await prisma.event.findUnique({
    where: { id },
    include: eventInclude,
  });
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  return formatEvent(event, requesterId);
}

export async function createEvent(data: EventInput, organizerId: number) {
  const created = await prisma.event.create({
    data: {
      title: data.title.trim(),
      description: data.description.trim(),
      category: data.category.trim(),
      location: data.location.trim(),
      eventDate: new Date(data.eventDate),
      capacity: data.capacity,
      imageUrl: data.imageUrl ?? null,
      organizerId,
    },
    include: eventInclude,
  });
  return formatEvent(created, organizerId);
}

export async function updateEvent(id: number, data: EventUpdateInput, requesterId: number) {
  const existing = await prisma.event.findUnique({
    where: { id },
    include: { _count: { select: { rsvps: true } } },
  });
  if (!existing) {
    throw new AppError(404, "Event not found");
  }
  if (existing.organizerId !== requesterId) {
    throw new AppError(403, "You can only modify your own events");
  }
  if (data.capacity !== undefined && data.capacity < existing._count.rsvps) {
    throw new AppError(400, "Capacity cannot be less than current RSVP count");
  }

  const updated = await prisma.event.update({
    where: { id },
    data: {
      ...(data.title !== undefined ? { title: data.title.trim() } : {}),
      ...(data.description !== undefined ? { description: data.description.trim() } : {}),
      ...(data.category !== undefined ? { category: data.category.trim() } : {}),
      ...(data.location !== undefined ? { location: data.location.trim() } : {}),
      ...(data.eventDate !== undefined ? { eventDate: new Date(data.eventDate) } : {}),
      ...(data.capacity !== undefined ? { capacity: data.capacity } : {}),
      ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
    },
    include: eventInclude,
  });
  return formatEvent(updated, requesterId);
}

export async function deleteEvent(id: number, requesterId: number) {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, "Event not found");
  }
  if (existing.organizerId !== requesterId) {
    throw new AppError(403, "You can only modify your own events");
  }

  await prisma.event.delete({ where: { id } });
}
