import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const monthSchema = z.string().regex(/^\d{4}-\d{2}$/);

export async function GET(request: Request) {
  const month = new URL(request.url).searchParams.get("month") || "";
  if (!monthSchema.safeParse(month).success) {
    return NextResponse.json({ error: "Choose a valid month." }, { status: 400 });
  }

  const start = new Date(`${month}-01T00:00:00.000Z`);
  if (Number.isNaN(start.getTime())) {
    return NextResponse.json({ error: "Choose a valid month." }, { status: 400 });
  }
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));

  const rows = await prisma.booking.findMany({
    where: {
      preferredAt: { gte: start, lt: end },
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    select: { preferredAt: true, preferredTime: true },
  });

  const busyByDate: Record<string, string[]> = {};
  for (const row of rows) {
    if (!row.preferredTime) continue;
    const date = row.preferredAt.toISOString().slice(0, 10);
    (busyByDate[date] ||= []).push(row.preferredTime);
  }

  return NextResponse.json({ busyByDate });
}
