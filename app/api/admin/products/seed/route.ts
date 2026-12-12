import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { products as defaultProducts } from "@/lib/data";

export async function POST() {
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const existingCount = await prisma.product.count();
    if (existingCount > 0) {
      return NextResponse.json({
        message: "Shop catalog already contains items.",
        seeded: 0,
      });
    }

    await prisma.product.createMany({
      data: defaultProducts.map((item) => ({
        name: item.name,
        category: item.category,
        description: item.description,
        imageUrl: item.image,
        active: true,
      })),
    });

    revalidatePath("/");
    revalidatePath("/products");

    return NextResponse.json({ seeded: defaultProducts.length });
  } catch (error) {
    console.error("Seed products failed:", error);
    return NextResponse.json({ error: "Could not seed default products." }, { status: 500 });
  }
}
