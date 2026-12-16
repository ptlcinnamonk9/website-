import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await auth();
  return session?.user && isAdminEmail(session.user.email) ? null : NextResponse.json({ error: "Admin access required." }, { status: 403 });
}

export async function POST(request: Request) {
  const denied = await requireAdmin(); if (denied) return denied;
  const data = await request.json();
  if (data.type === "package") {
    const parsed = z.object({ service: z.enum(["Training Session", "Grooming", "Hostel Stay"]), name: z.string().trim().min(2).max(100), description: z.string().trim().min(2).max(1000), priceLabel: z.string().trim().max(80).optional() }).safeParse(data);
    if (!parsed.success) return NextResponse.json({ error: "Check the package fields." }, { status: 400 });
    const item = await prisma.servicePackage.create({ data: parsed.data }); return NextResponse.json({ item });
  }
  if (data.type === "review") {
    const parsed = z.object({ name: z.string().trim().min(2).max(100), quote: z.string().trim().min(5).max(1500), rating: z.number().int().min(1).max(5) }).safeParse(data);
    if (!parsed.success) return NextResponse.json({ error: "Check the review fields." }, { status: 400 });
    return NextResponse.json({ item: await prisma.testimonial.create({ data: parsed.data }) });
  }
  if (data.type === "hostel") {
    const parsed = z.object({ introduction: z.string().max(3000), checkInInfo: z.string().max(1500), vaccinationInfo: z.string().max(1500), whatToBring: z.string().max(1500), houseRules: z.string().max(3000) }).safeParse(data);
    if (!parsed.success) return NextResponse.json({ error: "Check the hostel information fields." }, { status: 400 });
    return NextResponse.json({ item: await prisma.hostelInfo.upsert({ where: { id: "primary" }, create: { id: "primary", ...parsed.data }, update: parsed.data }) });
  }
  if (data.type === "gallery") {
    const parsed = z.object({ title: z.string().trim().min(2).max(120), service: z.string().trim().min(2).max(80), imageData: z.string().min(1), imageMime: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"]) }).safeParse(data);
    if (!parsed.success) return NextResponse.json({ error: "Choose a JPG, PNG, WebP or GIF image and add a title." }, { status: 400 });
    const bytes = Buffer.from(parsed.data.imageData, "base64");
    if (bytes.byteLength > 4 * 1024 * 1024) return NextResponse.json({ error: "Image must be 4 MB or smaller." }, { status: 400 });
    const item = await prisma.galleryImage.create({ data: { title: parsed.data.title, service: parsed.data.service, imageData: bytes, imageMime: parsed.data.imageMime } });
    return NextResponse.json({ item: { id: item.id, title: item.title, service: item.service } });
  }
  return NextResponse.json({ error: "Unknown content type." }, { status: 400 });
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin(); if (denied) return denied;
  const data = await request.json();
  if (data.type === "package") {
    const parsed = z.object({ id: z.string(), name: z.string().trim().min(2).max(100), description: z.string().trim().min(2).max(1000), priceLabel: z.string().trim().max(80).nullable(), active: z.boolean() }).safeParse(data);
    if (!parsed.success) return NextResponse.json({ error: "Check the package fields." }, { status: 400 });
    const { id, ...update } = parsed.data; return NextResponse.json({ item: await prisma.servicePackage.update({ where: { id }, data: update }) });
  }
  if (data.type === "review") {
    const parsed = z.object({ id: z.string(), active: z.boolean() }).safeParse(data);
    if (!parsed.success) return NextResponse.json({ error: "Invalid review update." }, { status: 400 });
    return NextResponse.json({ item: await prisma.testimonial.update({ where: { id: parsed.data.id }, data: { active: parsed.data.active } }) });
  }
  return NextResponse.json({ error: "Unknown content type." }, { status: 400 });
}

export async function DELETE(request: Request) {
  const denied = await requireAdmin(); if (denied) return denied;
  const { searchParams } = new URL(request.url); const type = searchParams.get("type"); const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing item id." }, { status: 400 });
  if (type === "package") await prisma.servicePackage.delete({ where: { id } });
  else if (type === "review") await prisma.testimonial.delete({ where: { id } });
  else if (type === "gallery") await prisma.galleryImage.delete({ where: { id } });
  else return NextResponse.json({ error: "Unknown content type." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
