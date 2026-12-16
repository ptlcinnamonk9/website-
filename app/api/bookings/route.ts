import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createCalendarEventForBooking } from "@/lib/google-calendar";

const bookingSchema = z.object({ name: z.string().trim().min(1).max(100), phone: z.string().trim().min(7).max(30).regex(/^\+?[0-9][0-9\s().-]{6,29}$/, "Enter a valid phone number."), service: z.enum(["Training Session", "Grooming", "Hostel Stay"]), serviceOption: z.string().trim().min(1).max(100), petName: z.string().trim().min(1).max(100), dogBreed: z.string().trim().min(1).max(80), dogAge: z.string().trim().min(1).max(40), dogSize: z.enum(["Small", "Medium", "Large"]), preferredAt: z.string().min(1), preferredTime: z.string().regex(/^(9:00 AM|10:30 AM|12:00 PM|2:00 PM|3:30 PM|4:30 PM)$/), notes: z.string().max(2000).optional().default("") });

async function sendBookingEmail(input: {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  idempotencyKey: string;
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !from) {
    throw new Error(
      "Resend email configuration is incomplete. Set RESEND_API_KEY and RESEND_FROM_EMAIL."
    );
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": input.idempotencyKey,
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      reply_to: input.replyTo,
      subject: input.subject,
      text: input.text,
    }),
  });

  if (!response.ok) {
    const responseBody = await response.text();
    throw new Error(
      `Resend email request failed (${response.status}): ${responseBody}`
    );
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Please sign in before making a booking." }, { status: 401 });
  const parsed = bookingSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please check the booking details and try again." }, { status: 400 });
  const profile = await prisma.user.findUnique({ where: { id: session.user.id }, select: { name: true, email: true } });
  if (!profile) return NextResponse.json({ error: "We couldn’t find your account. Please sign in again." }, { status: 401 });
  const preferredAt = new Date(`${parsed.data.preferredAt}T12:00:00.000Z`);
  if (Number.isNaN(preferredAt.getTime()) || preferredAt < new Date(new Date().toDateString())) return NextResponse.json({ error: "Please choose a future date." }, { status: 400 });
  const activeStatuses = ["PENDING", "CONFIRMED"] as const;
  const conflictingBooking = await prisma.booking.findFirst({
    where: {
      preferredAt,
      preferredTime: parsed.data.preferredTime,
      status: { in: [...activeStatuses] },
    },
    select: { id: true },
  });
  if (conflictingBooking) {
    return NextResponse.json({ error: "That time was just booked. Please choose another available time." }, { status: 409 });
  }

  const slotKey = `${parsed.data.preferredAt}:${parsed.data.preferredTime}`;
  let booking;
  try {
    booking = await prisma.$transaction(async (transaction) => {
      await transaction.user.update({ where: { id: session.user.id }, data: { name: parsed.data.name, phone: parsed.data.phone, phoneVerified: null } });
      return transaction.booking.create({ data: { userId: session.user.id, service: parsed.data.service, serviceOption: parsed.data.serviceOption, petName: parsed.data.petName, dogBreed: parsed.data.dogBreed, dogAge: parsed.data.dogAge, dogSize: parsed.data.dogSize, preferredAt, preferredTime: parsed.data.preferredTime, slotKey, notes: parsed.data.notes || null } });
    });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "That time was just booked. Please choose another available time." }, { status: 409 });
    }
    throw error;
  }

  let businessEmailSent = false;
  let customerEmailSent = false;
  try {
    const businessEmail = process.env.BUSINESS_EMAIL?.trim();
    if (!businessEmail) {
      throw new Error("Email configuration is incomplete. Set BUSINESS_EMAIL.");
    }
    const details = `Service: ${parsed.data.service} — ${parsed.data.serviceOption}\nPet: ${parsed.data.petName} (${parsed.data.dogBreed}, ${parsed.data.dogAge}, ${parsed.data.dogSize})\nPreferred date and time: ${parsed.data.preferredAt} at ${parsed.data.preferredTime}\nMobile: ${parsed.data.phone}\nNotes: ${parsed.data.notes || "None"}`;
    const [businessResult, customerResult] = await Promise.allSettled([
      sendBookingEmail({
        to: businessEmail,
        replyTo: profile.email,
        subject: `New ${parsed.data.service} booking request`,
        text: `A new booking request was received.\n\nCustomer: ${parsed.data.name}\nEmail: ${profile.email}\n${details}\n\nBooking ID: ${booking.id}`,
        idempotencyKey: `${booking.id}-business-email`,
      }),
      sendBookingEmail({
        to: profile.email,
        replyTo: businessEmail,
        subject: `We received ${parsed.data.petName}’s booking request`,
        text: `Hi ${parsed.data.name},\n\nWe received your booking request for ${parsed.data.petName}. This is a request, not a confirmed appointment. Our team will contact you to confirm availability and any price details.\n\n${details}\n\nThank you,\nPTL Cinnamon K9`,
        idempotencyKey: `${booking.id}-customer-email`,
      }),
    ]);
    businessEmailSent = businessResult.status === "fulfilled";
    customerEmailSent = customerResult.status === "fulfilled";
    if (businessResult.status === "rejected") console.error("Business booking email failed", businessResult.reason);
    if (customerResult.status === "rejected") console.error("Customer booking confirmation email failed", customerResult.reason);
    await prisma.booking.update({
      where: { id: booking.id },
      data: {
        emailSent: businessEmailSent,
        businessEmailSent,
        customerEmailSent,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown email provider error";
    console.error("Booking email delivery failed", message);
  }

  let calendarSynced = false;
  try {
    const cal = await createCalendarEventForBooking({
      bookingId: booking.id,
      service: parsed.data.service,
      serviceOption: parsed.data.serviceOption,
      petName: parsed.data.petName,
      dogBreed: parsed.data.dogBreed,
      dogAge: parsed.data.dogAge,
      dogSize: parsed.data.dogSize,
      customerName: parsed.data.name,
      customerEmail: profile.email,
      customerPhone: parsed.data.phone,
      preferredAt: parsed.data.preferredAt,
      preferredTime: parsed.data.preferredTime,
      notes: parsed.data.notes,
    });
    if (cal?.eventId) {
      calendarSynced = true;
      await prisma.booking.update({
        where: { id: booking.id },
        data: { googleEventId: cal.eventId },
      });
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown Google Calendar error";
    console.error("Google Calendar event creation failed", message);
  }

  return NextResponse.json(
    { id: booking.id, status: booking.status, emailSent: businessEmailSent, businessEmailSent, customerEmailSent, calendarSynced },
    { status: 201 }
  );
}
