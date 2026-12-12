import { NextResponse } from "next/server";
import { z } from "zod";
import nodemailer from "nodemailer";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createCalendarEventForBooking } from "@/lib/google-calendar";

const bookingSchema = z.object({ name: z.string().trim().min(1).max(100), phone: z.string().trim().min(7).max(30).regex(/^\+?[0-9][0-9\s().-]{6,29}$/, "Enter a valid phone number."), service: z.enum(["Training Session", "Grooming", "Hostel Stay"]), serviceOption: z.string().trim().min(1).max(100), petName: z.string().trim().min(1).max(100), dogBreed: z.string().trim().min(1).max(80), dogAge: z.string().trim().min(1).max(40), dogSize: z.enum(["Small", "Medium", "Large"]), preferredAt: z.string().min(1), preferredTime: z.string().regex(/^(9:00 AM|10:30 AM|12:00 PM|2:00 PM|3:30 PM|4:30 PM)$/), notes: z.string().max(2000).optional().default("") });

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Please sign in before making a booking." }, { status: 401 });
  const parsed = bookingSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please check the booking details and try again." }, { status: 400 });
  const profile = await prisma.user.findUnique({ where: { id: session.user.id }, select: { name: true, email: true } });
  if (!profile) return NextResponse.json({ error: "We couldn’t find your account. Please sign in again." }, { status: 401 });
  const preferredAt = new Date(`${parsed.data.preferredAt}T12:00:00.000Z`);
  if (Number.isNaN(preferredAt.getTime()) || preferredAt < new Date(new Date().toDateString())) return NextResponse.json({ error: "Please choose a future date." }, { status: 400 });
  const booking = await prisma.$transaction(async (transaction) => {
    await transaction.user.update({ where: { id: session.user.id }, data: { name: parsed.data.name, phone: parsed.data.phone, phoneVerified: null } });
    return transaction.booking.create({ data: { userId: session.user.id, service: parsed.data.service, serviceOption: parsed.data.serviceOption, petName: parsed.data.petName, dogBreed: parsed.data.dogBreed, dogAge: parsed.data.dogAge, dogSize: parsed.data.dogSize, preferredAt, preferredTime: parsed.data.preferredTime, notes: parsed.data.notes || null } });
  });
  let emailSent = false;
  try {
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPassword = process.env.SMTP_PASSWORD?.trim();
    const businessEmail = process.env.BUSINESS_EMAIL?.trim();
    if (!smtpUser || !smtpPassword || !businessEmail) {
      throw new Error("SMTP configuration is incomplete. Set SMTP_USER, SMTP_PASSWORD, and BUSINESS_EMAIL.");
    }
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: smtpUser, pass: smtpPassword },
      tls: { rejectUnauthorized: false }
    });
    await transporter.sendMail({
      from: `PTL Cinnamon K9 <${smtpUser}>`,
      to: businessEmail,
      replyTo: profile.email,
      subject: `New ${parsed.data.service} booking request`,
      text: `A new booking request was received.\n\nCustomer: ${parsed.data.name}\nEmail: ${profile.email}\nMobile: ${parsed.data.phone}\nService: ${parsed.data.service} — ${parsed.data.serviceOption}\nPet: ${parsed.data.petName}\nDog's breed: ${parsed.data.dogBreed}\nDog's age: ${parsed.data.dogAge}\nDog's size: ${parsed.data.dogSize}\nPreferred date: ${parsed.data.preferredAt} at ${parsed.data.preferredTime}\nNotes: ${parsed.data.notes || "None"}\n\nBooking ID: ${booking.id}`
    });
    emailSent = true;
    await prisma.booking.update({ where: { id: booking.id }, data: { emailSent: true } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown SMTP error";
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
    { id: booking.id, status: booking.status, emailSent, calendarSynced },
    { status: 201 }
  );
}
