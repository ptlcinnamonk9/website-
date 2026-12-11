import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const bodySchema = z.object({ phone: z.string().trim().max(30).regex(/^$|^\+?[0-9][0-9\s().-]{6,29}$/, "Enter a valid phone number.") });

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Check the number and try again." }, { status: 400 });
  await prisma.user.update({ where: { id: session.user.id }, data: { phone: parsed.data.phone || null, phoneVerified: null } });
  return NextResponse.json({ ok: true });
}
