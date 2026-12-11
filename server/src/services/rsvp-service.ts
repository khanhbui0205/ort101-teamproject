import { prisma } from "../prisma";
import { AppError } from "../errors";

export interface RsvpSummary {
  eventId: number;
  rsvpCount: number;
  hasRsvped: boolean;
}

export async function rsvpToEvent(eventId: number, userId: number): Promise<RsvpSummary> {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    const existing = await tx.rsvp.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
    if (existing) {
      throw new AppError(409, "You have already RSVPed to this event");
    }

    const [rsvpCount, ticketCount] = await Promise.all([
      tx.rsvp.count({ where: { eventId } }),
      tx.ticket.count({ where: { eventId } }),
    ]);
    const currentCount = rsvpCount + ticketCount;
    if (currentCount >= event.capacity) {
      throw new AppError(409, "Event is at full capacity");
    }

    await tx.rsvp.create({
      data: { eventId, userId },
    });

    return {
      eventId,
      rsvpCount: currentCount + 1,
      hasRsvped: true,
    };
  });
}

export async function cancelRsvp(eventId: number, userId: number): Promise<RsvpSummary> {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    const existing = await tx.rsvp.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
    if (!existing) {
      throw new AppError(404, "RSVP not found");
    }

    await tx.rsvp.delete({
      where: { id: existing.id },
    });

    const [rsvpCount, ticketCount, userTicketCount] = await Promise.all([
      tx.rsvp.count({ where: { eventId } }),
      tx.ticket.count({ where: { eventId } }),
      tx.ticket.count({ where: { eventId, userId } }),
    ]);
    return {
      eventId,
      rsvpCount: rsvpCount + ticketCount,
      hasRsvped: userTicketCount > 0,
    };
  });
}

