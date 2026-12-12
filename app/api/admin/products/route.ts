import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { getShopProducts } from "@/lib/shop";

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

export async function GET() {
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const products = await getShopProducts(true);
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const name = String(formData.get("name") || "").trim();
    const category = String(formData.get("category") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const price = String(formData.get("price") || "").trim();
    const imageUrl = String(formData.get("imageUrl") || "").trim();
    const fileEntry = formData.get("imageFile");

    if (!name || name.length > 100) {
      return NextResponse.json(
        { error: "Please enter a product name (max 100 characters)." },
        { status: 400 }
      );
    }
    if (!category || category.length > 60) {
      return NextResponse.json(
        { error: "Please choose or enter a category." },
        { status: 400 }
      );
    }
    if (!description || description.length > 600) {
      return NextResponse.json(
        { error: "Please enter a description (max 600 characters)." },
        { status: 400 }
      );
    }
    if (price.length > 40) {
      return NextResponse.json(
        { error: "Price label must be 40 characters or fewer." },
        { status: 400 }
      );
    }

    let imageData: Uint8Array<ArrayBuffer> | null = null;
    let imageMime: string | null = null;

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
      imageData = new Uint8Array(await fileEntry.arrayBuffer());
      imageMime = fileEntry.type;
    } else if (imageUrl) {
      if (!isValidHttpUrl(imageUrl)) {
        return NextResponse.json(
          { error: "Please provide a valid http(s) image URL." },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: "Please upload an image file or enter an image URL." },
        { status: 400 }
      );
    }

    const created = await prisma.product.create({
      data: {
        name,
        category,
        description,
        price: price || null,
        imageUrl: imageData ? null : imageUrl,
        imageData,
        imageMime,
        active: true,
      },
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

    return NextResponse.json(
      {
        product: {
          id: created.id,
          name: created.name,
          category: created.category,
          description: created.description,
          price: created.price,
          image: created.imageMime
            ? `/api/products/${created.id}/image?v=${created.updatedAt.getTime()}`
            : created.imageUrl || "",
          active: created.active,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin product create failed:", error);
    return NextResponse.json(
      { error: "Could not save product. Ensure database schema is pushed." },
      { status: 500 }
    );
  }
}
