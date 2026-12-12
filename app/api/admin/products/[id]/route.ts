import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function isValidHttpUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  try {
    const formData = await request.formData();
    const data: Record<string, unknown> = {};

    if (formData.has("name")) {
      const name = String(formData.get("name") || "").trim();
      if (!name || name.length > 100) {
        return NextResponse.json({ error: "Invalid product name." }, { status: 400 });
      }
      data.name = name;
    }
    if (formData.has("category")) {
      const category = String(formData.get("category") || "").trim();
      if (!category || category.length > 60) {
        return NextResponse.json({ error: "Invalid category." }, { status: 400 });
      }
      data.category = category;
    }
    if (formData.has("description")) {
      const description = String(formData.get("description") || "").trim();
      if (!description || description.length > 600) {
        return NextResponse.json({ error: "Invalid description." }, { status: 400 });
      }
      data.description = description;
    }
    if (formData.has("price")) {
      const price = String(formData.get("price") || "").trim();
      if (price.length > 40) {
        return NextResponse.json({ error: "Price too long." }, { status: 400 });
      }
      data.price = price || null;
    }
    if (formData.has("active")) {
      data.active = String(formData.get("active")) === "true";
    }

    const fileEntry = formData.get("imageFile");
    if (fileEntry instanceof File && fileEntry.size > 0) {
      if (!ALLOWED_MIME_TYPES.has(fileEntry.type)) {
        return NextResponse.json(
          { error: "Upload a JPG, PNG, WEBP, or GIF image." },
          { status: 400 }
        );
      }
      if (fileEntry.size > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { error: "Image must be 4 MB or smaller." },
          { status: 400 }
        );
      }
      data.imageData = new Uint8Array(await fileEntry.arrayBuffer());
      data.imageMime = fileEntry.type;
      data.imageUrl = null;
    } else if (formData.has("imageUrl")) {
      const imageUrl = String(formData.get("imageUrl") || "").trim();
      if (imageUrl) {
        if (!isValidHttpUrl(imageUrl)) {
          return NextResponse.json({ error: "Invalid image URL." }, { status: 400 });
        }
        data.imageUrl = imageUrl;
        data.imageData = null;
        data.imageMime = null;
      }
    }

    const updated = await prisma.product.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        category: true,
        description: true,
        price: true,
        imageUrl: true,
        imageMime: true,
        active: true,
        updatedAt: true,
      },
    });

    revalidatePath("/");
    revalidatePath("/products");

    return NextResponse.json({
      product: {
        id: updated.id,
        name: updated.name,
        category: updated.category,
        description: updated.description,
        price: updated.price,
        image: updated.imageMime
          ? `/api/products/${updated.id}/image?v=${updated.updatedAt.getTime()}`
          : updated.imageUrl || "",
        active: updated.active,
      },
    });
  } catch (error) {
    console.error("Admin product update failed:", error);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  try {
    await prisma.product.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/products");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin product delete failed:", error);
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}
