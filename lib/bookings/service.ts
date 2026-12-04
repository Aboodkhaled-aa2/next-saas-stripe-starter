import "server-only";

import { prisma } from "@/lib/db";
import { BookingStatus } from "@prisma/client";

export type BookingWindow = {
  startAt: Date;
  endAt: Date;
};

export type CreateBookingInput = {
  userId: string;
  customerId?: string | null;
  customerName: string;
  customerPhone?: string | null;
  customerEmail?: string | null;
  address?: string | null;
  service: string;
  propertyType?: string | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  propertySize?: string | null;
  notes?: string | null;
  startAt: Date;
  durationMinutes: number;
  travelBufferMinutes?: number;
  employeeId?: string | null;
  status?: BookingStatus;
};

export async function getBookingsForDay(userId: string, date: Date) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  return prisma.booking.findMany({
    where: {
      userId,
      startAt: {
        lt: endOfDay,
      },
      endAt: {
        gt: startOfDay,
      },
      status: {
        not: "CANCELLED",
      },
    },
    orderBy: {
      startAt: "asc",
    },
  });
}

export async function findBookingConflicts(
  userId: string,
  window: BookingWindow,
  employeeId?: string | null,
  travelBufferMinutes = 0,
) {
  if (
    Number.isNaN(window.startAt.getTime()) ||
    Number.isNaN(window.endAt.getTime()) ||
    window.startAt >= window.endAt
  ) {
    return [];
  }

  const normalizedBufferMinutes = Math.max(0, travelBufferMinutes);
  const bufferMs = normalizedBufferMinutes * 60_000;

  const candidates = await prisma.booking.findMany({
    where: {
      userId,
      status: {
        not: "CANCELLED",
      },
      startAt: {
        lt: new Date(window.endAt.getTime() + bufferMs),
      },
      endAt: {
        gt: new Date(window.startAt.getTime() - bufferMs),
      },
      ...(employeeId ? { employeeId } : {}),
    },
    orderBy: {
      startAt: "asc",
    },
  });

  return candidates.filter((booking) => {
    const existingBufferMs =
      Math.max(0, booking.travelBufferMinutes) * 60_000;
    const existingStartWithBuffer =
      booking.startAt.getTime() - existingBufferMs;
    const existingEndWithBuffer =
      booking.endAt.getTime() + existingBufferMs;
    const requestedStartWithBuffer =
      window.startAt.getTime() - bufferMs;
    const requestedEndWithBuffer =
      window.endAt.getTime() + bufferMs;

    return (
      existingStartWithBuffer < requestedEndWithBuffer &&
      existingEndWithBuffer > requestedStartWithBuffer
    );
  });
}

export async function createBooking(input: CreateBookingInput) {
  if (
    Number.isNaN(input.startAt.getTime()) ||
    Number.isNaN(input.durationMinutes) ||
    input.durationMinutes <= 0
  ) {
    throw new Error("Booking duration must be greater than zero.");
  }

  if (input.startAt <= new Date()) {
    throw new Error("Booking start time must be in the future.");
  }

  if (input.startAt >= new Date(input.startAt.getTime() + input.durationMinutes * 60_000)) {
    throw new Error("Booking start time must be before its end time.");
  }

  const endAt = new Date(
    input.startAt.getTime() + input.durationMinutes * 60_000,
  );

  if (input.employeeId) {
    const employee = await prisma.employee.findFirst({
      where: {
        id: input.employeeId,
        userId: input.userId,
        active: true,
      },
      select: { id: true },
    });

    if (!employee) {
      throw new Error("The selected employee is not available.");
    }
  }

  return prisma.$transaction(async (tx) => {
    // Serialize booking creation per business so simultaneous requests cannot
    // both pass the conflict check before either appointment is inserted.
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${input.userId}))`;

    const bufferMs = Math.max(0, input.travelBufferMinutes ?? 0) * 60_000;
    const candidates = await tx.booking.findMany({
      where: {
        userId: input.userId,
        status: { not: "CANCELLED" },
        startAt: { lt: new Date(endAt.getTime() + bufferMs) },
        endAt: { gt: new Date(input.startAt.getTime() - bufferMs) },
        ...(input.employeeId ? { employeeId: input.employeeId } : {}),
      },
      orderBy: { startAt: "asc" },
    });

    const conflicts = candidates.filter((booking) => {
      const existingBufferMs =
        Math.max(0, booking.travelBufferMinutes) * 60_000;
      return (
        booking.startAt.getTime() - existingBufferMs <
          endAt.getTime() + bufferMs &&
        booking.endAt.getTime() + existingBufferMs >
          input.startAt.getTime() - bufferMs
      );
    });

    if (conflicts.length > 0) {
      throw new Error("The requested booking time conflicts with an existing booking.");
    }

    return tx.booking.create({
      data: {
        userId: input.userId,
        customerId: input.customerId ?? null,
        customerName: input.customerName,
        customerPhone: input.customerPhone ?? null,
        customerEmail: input.customerEmail ?? null,
        address: input.address ?? null,
        service: input.service,
        propertyType: input.propertyType ?? null,
        bedrooms: input.bedrooms ?? null,
        bathrooms: input.bathrooms ?? null,
        propertySize: input.propertySize ?? null,
        notes: input.notes ?? null,
        startAt: input.startAt,
        endAt,
        durationMinutes: input.durationMinutes,
        travelBufferMinutes: input.travelBufferMinutes ?? 0,
        employeeId: input.employeeId ?? null,
        status: input.status ?? BookingStatus.PENDING,
      },
    });
  });
}
