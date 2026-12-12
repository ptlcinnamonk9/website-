import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAdminEmail } from "@/lib/admin";
import { ProfileForm } from "@/components/profile-form";
import Link from "next/link";
import { ArrowRight, CalendarDays, ShieldCheck } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/dashboard");
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { bookings: { orderBy: { preferredAt: "desc" } } },
  });
  if (!user) redirect("/login");

  const admin = isAdminEmail(user.email);

  return (
    <main className="dashboard">
      <div className="wrap">
        <div className="dashboard-top">
          <div>
            <span className="eyebrow">Your little corner</span>
            <h1>Hello, {user.name?.split(" ")[0] || "there"}.</h1>
            <p>Everything for your dog, all in one handy place.</p>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {admin && (
              <Link className="button button-blush" href="/admin">
                <ShieldCheck size={15} /> Admin Shop Panel
              </Link>
            )}
            <Link className="button" href="/book">
              Book a visit <ArrowRight size={14} />
            </Link>
          </div>
        </div>
        <div className="profile-grid">
          <ProfileForm
            name={user.name || "Dog parent"}
            email={user.email}
            phone={user.phone || ""}
          />
          <section className="panel">
            <h2>Your visits &amp; requests</h2>
            {user.bookings.length ? (
              <div className="booking-list">
                {user.bookings.map((b) => (
                  <article className="booking-item" key={b.id}>
                    <div>
                      <div className="booking-service">
                        {b.service}
                        {b.serviceOption ? ` · ${b.serviceOption}` : ""}
                      </div>
                      <div className="booking-meta">
                        {b.petName ? `${b.petName} · ` : ""}
                        {b.dogBreed} · {b.dogAge}
                        {b.dogSize ? ` · ${b.dogSize}` : ""} ·{" "}
                        {new Date(b.preferredAt).toLocaleDateString("en-LK", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                        {b.preferredTime ? ` · ${b.preferredTime}` : ""}
                      </div>
                    </div>
                    <span className="status">{b.status.toLowerCase()}</span>
                  </article>
                ))}
              </div>
            ) : (
              <div className="booking-empty">
                <CalendarDays size={24} />
                <h3>No visits on the calendar yet.</h3>
                <p>When you book with us, you’ll find the details here.</p>
                <Link
                  className="text-link"
                  href="/book"
                  style={{ marginTop: 10 }}
                >
                  Book a visit <ArrowRight size={13} />
                </Link>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
