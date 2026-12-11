import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { BookingForm } from "@/components/booking-form";
import { Mail, Phone, MapPin } from "lucide-react";

export default async function BookPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/book");
  return <main className="booking-page"><div className="wrap booking-layout"><aside className="booking-intro"><span className="eyebrow">Your dog’s next good day</span><h1>Let’s make a <em>plan.</em></h1><p>Tell us a little about your dog and what you have in mind. We’ll get back to you to find a time that works.</p><div className="contact-card"><strong>Need a hand? We’re right here.</strong><a href="mailto:hello@ptlcinnamonk9.com"><Mail size={14} /> hello@ptlcinnamonk9.com</a><a href="https://wa.me/94769028526" target="_blank" rel="noreferrer"><Phone size={14} /> +94 76 902 8526</a><a href="https://maps.app.goo.gl/UMyV9Gin1UmzySdy9" target="_blank" rel="noreferrer" style={{ display: "flex", gap: 8, fontSize: 12, marginTop: 10, color: "#485747" }}><MapPin size={14} /> View our location</a></div></aside><section className="form-card"><h2>Book a visit</h2><p>We’ll be in touch to confirm all the details.</p><BookingForm name={session.user.name || ""} email={session.user.email || ""} phone={session.user.phone || ""} /></section></div></main>;
}
