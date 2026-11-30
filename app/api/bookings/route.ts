import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { createBooking } from "@/lib/bookings/service";

export const runtime = "nodejs";

export const POST = auth(async (request) => {
  const user = request.auth?.user;
  if (!user?.id) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const customerName = typeof body.customerName === "string" ? body.customerName.trim() : "";
    const service = typeof body.service === "string" ? body.service.trim() : "";
    const startAt = typeof body.startAt === "string" ? new Date(body.startAt) : null;
    const durationMinutes = Number(body.durationMinutes);
    const customerPhone = typeof body.customerPhone === "string" ? body.customerPhone.trim() : "";
    const customerEmail = typeof body.customerEmail === "string" ? body.customerEmail.trim().toLowerCase() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    const status = body.status === "CONFIRMED" ? "CONFIRMED" : "PENDING";

    if (!customerName || !service || !startAt || Number.isNaN(startAt.getTime())) {
      return NextResponse.json({ error: "Customer, service, and appointment date are required." }, { status: 400 });
    }
    if (!Number.isInteger(durationMinutes) || durationMinutes < 15 || durationMinutes > 720) {
      return NextResponse.json({ error: "Duration must be between 15 and 720 minutes." }, { status: 400 });
    }

    const booking = await createBooking({
      userId: user.id, customerName, customerPhone: customerPhone || null,
      customerEmail: customerEmail || null, address: address || null,
      service, notes: notes || null, startAt, durationMinutes, status,
    });

    return NextResponse.json({ success: true, booking: { id: booking.id } }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("conflicts with an existing booking")) {
      return NextResponse.json({ error: "This time conflicts with another appointment. Please choose another time." }, { status: 409 });
    }
    if (message.includes("must be in the future")) {
      return NextResponse.json({ error: "Appointment must be scheduled in the future." }, { status: 400 });
    }
    console.error("[MANUAL BOOKING CREATE]", error);
    return NextResponse.json({ error: "Unable to create appointment. Please try again." }, { status: 500 });
  }
});
