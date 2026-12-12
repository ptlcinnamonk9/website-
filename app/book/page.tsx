import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { BookingForm, type Service } from "@/components/booking-form";

const validServices: Service[] = [
  "Training Session",
  "Grooming",
  "Hostel Stay",
];

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; option?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/book");

  const params = await searchParams;
  const initialService = validServices.includes(params.service as Service)
    ? (params.service as Service)
    : undefined;
  const initialOption =
    typeof params.option === "string" ? params.option : undefined;

  return (
    <main className="booking-page">
      <section className="booking-hero">
        <h1>
          Book Your Pet’s
          <br />
          Pampering Session
        </h1>
        <p>A simple way to give your furry friend the care they deserve.</p>
      </section>

      <BookingForm
        name={session.user.name || ""}
        email={session.user.email || ""}
        phone={session.user.phone || ""}
        initialService={initialService}
        initialOption={initialOption}
      />
    </main>
  );
}
