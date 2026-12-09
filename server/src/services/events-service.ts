import { prisma } from "../prisma";
import { AppError } from "../errors";

export interface EventInput {
  title: string;
  description: string;
  category: string;
  location: string;
  eventDate: string;
  capacity: number;
}

export type EventUpdateInput = Partial<EventInput>;

export interface EventListFilters {
  q?: string;
  category?: string;
  upcoming?: boolean;
}

export async function listEvents(filters: EventListFilters = {}) {
  const where: {
    category?: string;
    eventDate?: { gte: Date };
  } = {};

  if (filters.category) {
    where.category = filters.category;
  }
  if (filters.upcoming) {
    where.eventDate = { gte: new Date() };
  }

  const events = await prisma.event.findMany({
    where,
    orderBy: { eventDate: "asc" },
  });

  const query = filters.q?.trim().toLowerCase();
  if (!query) {
    return events;
  }

  return events.filter(
    (event) =>
      event.title.toLowerCase().includes(query) ||
      event.description.toLowerCase().includes(query) ||
      event.location.toLowerCase().includes(query)
  );
}

export async function getEventById(id: number) {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  return event;
}

export async function createEvent(data: EventInput) {
  return prisma.event.create({
    data: {
      title: data.title.trim(),
      description: data.description.trim(),
      category: data.category.trim(),
      location: data.location.trim(),
      eventDate: new Date(data.eventDate),
      capacity: data.capacity,
    },
  });
}

export async function updateEvent(id: number, data: EventUpdateInput) {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, "Event not found");
  }

  return prisma.event.update({
    where: { id },
    data: {
      ...(data.title !== undefined ? { title: data.title.trim() } : {}),
      ...(data.description !== undefined ? { description: data.description.trim() } : {}),
      ...(data.category !== undefined ? { category: data.category.trim() } : {}),
      ...(data.location !== undefined ? { location: data.location.trim() } : {}),
      ...(data.eventDate !== undefined ? { eventDate: new Date(data.eventDate) } : {}),
      ...(data.capacity !== undefined ? { capacity: data.capacity } : {}),
    },
  });
}

export async function deleteEvent(id: number) {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, "Event not found");
  }

  await prisma.event.delete({ where: { id } });
}

