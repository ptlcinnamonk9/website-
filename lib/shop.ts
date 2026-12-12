import { prisma } from "@/lib/prisma";
import { products as fallbackProducts } from "@/lib/data";

export type ShopProduct = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: string | null;
  image: string;
  active: boolean;
  isFallback?: boolean;
};

const defaultImage =
  "https://images.unsplash.com/photo-1551717743-49959800b1f6?auto=format&fit=crop&w=700&q=80";

const brokenUnsplashPrefix =
  "https://images.unsplash.com/photo-1601758123927-1964ab6c9c85";

export function safeProductImage(url: string | null) {
  if (!url || url.startsWith(brokenUnsplashPrefix)) return defaultImage;
  return url;
}

export async function getShopProducts(
  includeInactive = false
): Promise<ShopProduct[]> {
  try {
    const rows = await prisma.product.findMany({
      where: includeInactive ? undefined : { active: true },
      orderBy: { createdAt: "desc" },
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

    if (rows.length > 0 || includeInactive) {
      return rows.map((row) => ({
        id: row.id,
        name: row.name,
        category: row.category,
        description: row.description,
        price: row.price,
        image: row.imageMime
          ? `/api/products/${row.id}/image?v=${row.updatedAt.getTime()}`
          : safeProductImage(row.imageUrl),
        active: row.active,
      }));
    }
  } catch (error) {
    console.error("Failed to load products from database, using defaults:", error);
  }

  return fallbackProducts.map((item, idx) => ({
    id: `fallback-${idx}`,
    name: item.name,
    category: item.category,
    description: item.description,
    price: null,
    image: item.image,
    active: true,
    isFallback: true,
  }));
}
