import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import {
  AdminShopManager,
  type AdminBookingRow,
} from "@/components/admin-shop-manager";
import type { ShopProduct } from "@/lib/shop";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/admin");
  }

  if (!isAdminEmail(session.user.email)) {
    return (
      <main className="dashboard">
        <div className="wrap">
          <div className="panel" style={{ maxWidth: 520, margin: "40px auto" }}>
            <ShieldAlert size={28} color="#402e56" />
            <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", marginTop: 14 }}>
              Admin Access Required
            </h1>
            <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>
              You are signed in as <strong>{session.user.email}</strong>, which
              does not have admin permissions for the shop manager.
            </p>
            <Link className="button" href="/dashboard" style={{ marginTop: 12 }}>
              <ArrowLeft size={14} /> Back to My Account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  let dbReady = true;
  let initialProducts: ShopProduct[] = [];
  try {
    const rows = await prisma.product.findMany({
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
    initialProducts = rows.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category,
      description: row.description,
      price: row.price,
      image: row.imageMime
        ? `/api/products/${row.id}/image?v=${row.updatedAt.getTime()}`
        : row.imageUrl || "",
      active: row.active,
    }));
  } catch (error) {
    console.error("Admin products load error:", error);
    dbReady = false;
  }

  let initialBookings: AdminBookingRow[] = [];
  try {
    const bookingRows = await prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        user: { select: { name: true, email: true, phone: true } },
      },
    });
    initialBookings = bookingRows.map((b) => ({
      id: b.id,
      service: b.service,
      serviceOption: b.serviceOption,
      petName: b.petName,
      dogBreed: b.dogBreed,
      dogAge: b.dogAge,
      dogSize: b.dogSize,
      preferredAt: b.preferredAt.toISOString(),
      preferredTime: b.preferredTime,
      notes: b.notes,
      status: b.status,
      customerName: b.user.name || "Customer",
      customerEmail: b.user.email,
      customerPhone: b.user.phone || "",
    }));
  } catch (error) {
    console.error("Admin bookings load error:", error);
  }

  return (
    <main className="dashboard">
      <div className="wrap">
        <div className="dashboard-top">
          <div>
            <span className="eyebrow">PTL Cinnamon K9 · Studio Admin</span>
            <h1>Shop &amp; Booking Manager</h1>
            <p>
              Upload product photos to The Little Shop and review incoming
              appointments.
            </p>
          </div>
          <Link className="button button-outline" href="/products">
            View Public Shop
          </Link>
        </div>

        <AdminShopManager
          initialProducts={initialProducts}
          initialBookings={initialBookings}
          dbReady={dbReady}
        />
      </div>
    </main>
  );
}
