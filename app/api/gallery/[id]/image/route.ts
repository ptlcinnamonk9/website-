import { prisma } from "@/lib/prisma";
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const image = await prisma.galleryImage.findUnique({ where: { id }, select: { imageData: true, imageMime: true, active: true } });
  if (!image?.active) return new Response("Not found", { status: 404 });
  return new Response(image.imageData, { headers: { "Content-Type": image.imageMime, "Cache-Control": "public, max-age=3600" } });
}
