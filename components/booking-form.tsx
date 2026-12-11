"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { PawPrint } from "lucide-react";

export function BookingForm({ name, email, phone }: { name: string; email: string; phone: string }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const response = await fetch("/api/bookings", { method: "POST", body: JSON.stringify(Object.fromEntries(form)), headers: { "Content-Type": "application/json" } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We couldn’t send that just now.");
      setError(false); setMessage(result.emailSent ? "Thanks! Your request is saved and sent to PTL Cinnamon K9. We’ll be in touch to confirm." : "Your request is saved to your account, but our email notification didn’t go through. Please call +94 77 123 4567 so we can confirm we received it."); formElement.reset(); router.refresh();
    } catch (e) { setError(true); setMessage(e instanceof Error ? e.message : "We couldn’t send that just now."); }
    finally { setBusy(false); }
  }
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return <form onSubmit={submit}><div className="form-two"><div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" defaultValue={name} autoComplete="name" required maxLength={100} /></div><div className="field"><label htmlFor="email">Email address</label><input id="email" value={email} readOnly /></div></div><div className="form-two"><div className="field"><label htmlFor="phone">Mobile number</label><input id="phone" name="phone" type="tel" defaultValue={phone} placeholder="+94 77 123 4567" required maxLength={30} /></div><div className="field"><label htmlFor="service">What can we help with?</label><select id="service" name="service" defaultValue="" required><option value="" disabled>Choose a service</option><option>Training Session</option><option>Grooming</option><option>Hostel Stay</option></select></div></div><p className="form-hint">We’ll use this number to contact you about your booking. No verification is required.</p><div className="form-two"><div className="field"><label htmlFor="dogBreed">Dog’s breed</label><input id="dogBreed" name="dogBreed" placeholder="e.g. Cinnamon K9 mix" required maxLength={80} /></div><div className="field"><label htmlFor="dogAge">Dog’s age</label><input id="dogAge" name="dogAge" placeholder="e.g. 2 years" required maxLength={40} /></div></div><div className="field"><label htmlFor="preferredAt">Preferred date</label><input id="preferredAt" name="preferredAt" type="date" required min={today.toISOString().split("T")[0]} /></div><div className="field"><label htmlFor="notes">Anything else we should know? <span style={{ fontWeight: 400, color: "#83877e" }}>(optional)</span></label><textarea id="notes" name="notes" placeholder="A little about what your dog loves, or what you have in mind…" maxLength={2000} /></div>{message && <div className={`form-message ${error ? "form-error" : "form-success"}`} role="status">{message}</div>}<button className={`button booking-submit ${busy ? "booking-submit--busy" : ""}`} type="submit" disabled={busy} style={{ opacity: busy ? .65 : 1 }}><span className="booking-submit-inner">{busy ? <><span className="booking-paw"><PawPrint size={14} fill="currentColor" /></span><span>Sending…</span></> : "Send booking request →"}</span></button><p className="form-note">This is a booking request, not a confirmed appointment. We’ll contact you to work out the details.</p></form>;
}
