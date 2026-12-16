import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { deleteCalendarEvent } from "@/lib/google-calendar";

const statusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
}).refine((value) => value.status !== undefined || value.adminNotes !== undefined);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  const parsed = statusSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid booking status." }, { status: 400 });
  }

  try {
    const existing = await prisma.booking.findUnique({
      where: { id },
      select: { id: true, googleEventId: true, preferredAt: true, preferredTime: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    let nextEventId = existing.googleEventId;
    if (parsed.data.status === "CANCELLED" && existing.googleEventId) {
      try {
        await deleteCalendarEvent(existing.googleEventId);
        nextEventId = null;
      } catch (err) {
        console.error("Failed to remove Google Calendar event:", err);
      }
    }

    const active = parsed.data.status === "PENDING" || parsed.data.status === "CONFIRMED";
    const slotKey = active && existing.preferredTime
      ? `${existing.preferredAt.toISOString().slice(0, 10)}:${existing.preferredTime}`
      : parsed.data.status
        ? null
        : undefined;
    const updated = await prisma.booking.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status, slotKey } : {}),
        ...(parsed.data.adminNotes !== undefined ? { adminNotes: parsed.data.adminNotes || null } : {}),
        ...(parsed.data.status === "CANCELLED" ? { googleEventId: nextEventId } : {}),
      },
      select: { id: true, status: true, googleEventId: true, adminNotes: true },
    });
    return NextResponse.json({ booking: updated });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "That time is already reserved by another booking." }, { status: 409 });
    }
    console.error("Update booking status failed:", error);
    return NextResponse.json({ error: "Could not update booking." }, { status: 500 });
  }
}
