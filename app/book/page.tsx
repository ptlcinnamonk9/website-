import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { BookingForm } from "@/components/booking-form";
import { Mail, Phone, MapPin, PawPrint } from "lucide-react";

export default async function BookPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/book");
  return <main className="booking-page"><section className="booking-hero"><span className="eyebrow">A good day starts here</span><h1>Book your dog’s <em>next good day.</em></h1><p>A few details help us find the right care, date and time for your best friend.</p></section><div className="wrap booking-shell"><div className="booking-contact-strip"><div><span className="booking-contact-icon"><PawPrint size={18} /></span><span><strong>Thoughtful care, made personal</strong><small>We’ll be in touch to confirm all the details.</small></span></div><div className="booking-contact-links"><a href="mailto:hello@ptlcinnamonk9.com"><Mail size={14} /> hello@ptlcinnamonk9.com</a><a href="https://wa.me/94769028526" target="_blank" rel="noreferrer"><Phone size={14} /> +94 76 902 8526</a></div></div><BookingForm name={session.user.name || ""} email={session.user.email || ""} phone={session.user.phone || ""} /><div className="booking-location"><MapPin size={14} /><span>Have a question? <a href="https://maps.app.goo.gl/UMyV9Gin1UmzySdy9" target="_blank" rel="noreferrer">Come find us in Galle</a></span></div></div></main>;
}
