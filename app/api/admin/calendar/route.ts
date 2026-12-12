import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const patchSchema = z.object({
  calendarId: z.string().trim().min(1).max(200),
});

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const parsed = patchSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid Calendar ID." }, { status: 400 });
  }

  const updated = await prisma.calendarConnection.update({
    where: { id: "primary" },
    data: { calendarId: parsed.data.calendarId },
    select: { email: true, calendarId: true },
  });

  return NextResponse.json({ connection: updated });
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  await prisma.calendarConnection.deleteMany({ where: { id: "primary" } });
  return NextResponse.json({ ok: true });
}
