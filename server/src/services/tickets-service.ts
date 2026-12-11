import crypto from "node:crypto";
import { prisma } from "../prisma";
import { AppError } from "../errors";

export interface BookTicketsInput {
  attendeeName: string;
  attendeeEmail: string;
  quantity: number;
}

function generateTicketCode(eventId: number): string {
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `CEH-${String(eventId).padStart(3, "0")}-${randomPart}`;
}

export async function bookTickets(
  eventId: number,
  userId: number,
  input: BookTicketsInput
) {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    const [rsvpCount, ticketCount] = await Promise.all([
      tx.rsvp.count({ where: { eventId } }),
      tx.ticket.count({ where: { eventId } }),
    ]);
    const occupied = rsvpCount + ticketCount;

    if (occupied + input.quantity > event.capacity) {
      const remaining = Math.max(0, event.capacity - occupied);
      throw new AppError(
        409,
        remaining === 0
          ? "Event is at full capacity"
          : `Only ${remaining} seat(s) remaining for this event`
      );
    }

    const createdTickets = [];
    for (let i = 0; i < input.quantity; i += 1) {
      const ticket = await tx.ticket.create({
        data: {
          ticketCode: generateTicketCode(eventId),
          attendeeName: input.attendeeName.trim(),
          attendeeEmail: input.attendeeEmail.trim().toLowerCase(),
          eventId,
          userId,
        },
      });
      createdTickets.push(ticket);
    }

    return {
      eventId,
      rsvpCount: occupied + input.quantity,
      hasRsvped: true,
      tickets: createdTickets,
    };
  });
}

export async function listEventTicketsForUser(eventId: number, userId: number) {
  return prisma.ticket.findMany({
    where: { eventId, userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function listMyTickets(userId: number) {
  return prisma.ticket.findMany({
    where: { userId },
    include: {
      event: {
        include: {
          organizer: {
            select: { id: true, name: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function cancelTicket(ticketId: number, userId: number) {
  const existing = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!existing) {
    throw new AppError(404, "Ticket not found");
  }
  if (existing.userId !== userId) {
    throw new AppError(403, "You can only cancel your own tickets");
  }

  await prisma.ticket.delete({ where: { id: ticketId } });
  return { ticketId, eventId: existing.eventId };
}

