import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const product = await prisma.product.findUnique({
    where: { id },
    select: { imageData: true, imageMime: true },
  });

  if (!product?.imageData || !product.imageMime) {
    return new NextResponse("Image not found", { status: 404 });
  }

  return new NextResponse(new Uint8Array(product.imageData), {
    status: 200,
    headers: {
      "Content-Type": product.imageMime,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
