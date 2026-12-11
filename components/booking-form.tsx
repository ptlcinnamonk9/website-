"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, PawPrint } from "lucide-react";

type Service = "Training Session" | "Grooming" | "Hostel Stay";
type BookingValues = {
  petName: string;
  dogBreed: string;
  dogAge: string;
  dogSize: string;
  name: string;
  phone: string;
  service: Service | "";
  serviceOption: string;
  preferredAt: string;
  preferredTime: string;
  notes: string;
};

const steps = ["Pet details", "Choose service", "Date & time", "Confirmation"];
const serviceOptions: Record<Service, string[]> = {
  "Training Session": ["Puppy foundations", "Everyday manners", "One-to-one guidance"],
  Grooming: ["Full groom", "Bath & blow dry", "Brush & tidy", "Nail trim"],
  "Hostel Stay": ["Day care", "Overnight stay", "Extended stay"],
};
const serviceDescriptions: Record<Service, string> = {
  "Training Session": "Kind, practical coaching for you and your dog.",
  Grooming: "A calm freshen-up, shaped around their coat and comfort.",
  "Hostel Stay": "A safe, supervised home from home while you’re away.",
};
const timeSlots = ["9:00 AM", "10:30 AM", "12:00 PM", "2:00 PM", "3:30 PM", "4:30 PM"];

export function BookingForm({ name, email, phone }: { name: string; email: string; phone: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [values, setValues] = useState<BookingValues>({
    petName: "", dogBreed: "", dogAge: "", dogSize: "", name, phone,
    service: "", serviceOption: "", preferredAt: "", preferredTime: "", notes: "",
  });

  function update<K extends keyof BookingValues>(key: K, value: BookingValues[K]) {
    setValues(current => ({ ...current, [key]: value }));
  }

  function nextStep() {
    setError("");
    if (step === 0) {
      if (![values.petName, values.dogBreed, values.dogAge, values.dogSize, values.name, values.phone].every(value => value.trim())) {
        setError("Please fill in each pet and contact detail to continue."); return;
      }
      if (!/^\+?[0-9][0-9\s().-]{6,29}$/.test(values.phone.trim())) {
        setError("Please enter a valid mobile number."); return;
      }
    }
    if (step === 1 && (!values.service || !values.serviceOption)) {
      setError("Choose a service and one option to continue."); return;
    }
    if (step === 2 && (!values.preferredAt || !values.preferredTime)) {
      setError("Choose a preferred date and time."); return;
    }
    setStep(current => Math.min(current + 1, steps.length - 1));
  }

  async function submit() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        body: JSON.stringify(values),
        headers: { "Content-Type": "application/json" },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We couldn’t send that just now.");
      setEmailSent(Boolean(result.emailSent));
      setSuccess(true);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "We couldn’t send that just now.");
    } finally {
      setBusy(false);
    }
  }

  const chosenDate = values.preferredAt
    ? new Date(`${values.preferredAt}T12:00:00`).toLocaleDateString("en-LK", { day: "numeric", month: "long", year: "numeric" })
    : "Not selected";

  function field(label: string, key: keyof BookingValues, placeholder: string, type = "text", maxLength = 100) {
    return <label className="booking-field" htmlFor={key}>
      <span>{label}</span>
      <input id={key} name={key} type={type} value={values[key] as string} onChange={event => update(key, event.target.value as never)} placeholder={placeholder} maxLength={maxLength} />
    </label>;
  }

  return <div className="booking-wizard">
    <div className="booking-progress" aria-label="Booking steps">
      {steps.map((label, index) => <div className={`booking-progress-step ${index === step ? "is-current" : ""} ${index < step ? "is-done" : ""}`} key={label}>
        <span className="progress-number">{index < step ? <Check size={14} /> : `0${index + 1}`}</span>
        <span>{label}</span>
        {index < steps.length - 1 && <span className="progress-arrow" aria-hidden="true">⟶</span>}
      </div>)}
    </div>

    <div className="booking-wizard-layout">
      <section className="booking-step-panel" aria-live="polite">
        {!success ? <>
          <div className="booking-step-heading">
            <span className="eyebrow">Step 0{step + 1} of 04</span>
            <h2>{steps[step]}</h2>
            <p>{[
              "Tell us about your dog and who we should contact.",
              "Pick the kind of care that feels right for your dog.",
              "Choose a date and a preferred arrival time.",
              "Check your request before sending it to our team.",
            ][step]}</p>
          </div>

          {step === 0 && <div className="booking-fields">
            <div className="booking-subhead"><PawPrint size={17} /><h3>Pet details</h3></div>
            <div className="booking-field-grid">
              {field("Pet’s name", "petName", "e.g. Cinnamon")}
              {field("Breed", "dogBreed", "e.g. Labrador mix", "text", 80)}
              {field("Age", "dogAge", "e.g. 2 years", "text", 40)}
              <label className="booking-field"><span>Pet size</span><select value={values.dogSize} onChange={event => update("dogSize", event.target.value)}><option value="">Choose size</option><option>Small</option><option>Medium</option><option>Large</option></select></label>
            </div>
            <div className="booking-subhead booking-subhead--contact"><PawPrint size={17} /><h3>Contact details</h3></div>
            <div className="booking-field-grid">
              {field("Owner name", "name", "Your name")}
              <label className="booking-field"><span>Email address</span><input value={email} readOnly aria-readonly="true" /></label>
              {field("Mobile number", "phone", "+94 77 123 4567", "tel", 30)}
            </div>
          </div>}

          {step === 1 && <div className="booking-service-choices">
            {(Object.keys(serviceOptions) as Service[]).map((service, index) => <button type="button" className={`booking-service-option ${values.service === service ? "is-selected" : ""}`} key={service} onClick={() => { update("service", service); update("serviceOption", ""); }} aria-pressed={values.service === service}>
              <span className="service-choice-number">0{index + 1}</span><span className="service-choice-copy"><strong>{service === "Hostel Stay" ? "Dog hostel" : service === "Training Session" ? "Dog training" : "Gentle grooming"}</strong><small>{serviceDescriptions[service]}</small></span><span className="choice-radio" />
            </button>)}
            {values.service && <div className="service-detail-choices"><h3>Choose an option</h3><div className="booking-pill-grid">{serviceOptions[values.service].map(option => <button type="button" className={`booking-pill ${values.serviceOption === option ? "is-selected" : ""}`} key={option} onClick={() => update("serviceOption", option)} aria-pressed={values.serviceOption === option}>{option}</button>)}</div></div>}
          </div>}

          {step === 2 && <div className="booking-date-time">
            <label className="booking-field booking-date-field"><span><CalendarDays size={15} /> Preferred date</span><input type="date" min={new Date().toLocaleDateString("en-CA")} value={values.preferredAt} onChange={event => update("preferredAt", event.target.value)} /></label>
            <div className="booking-time-title"><Clock3 size={16} /><h3>Preferred time</h3></div>
            <div className="booking-time-grid">{timeSlots.map(time => <button type="button" className={`booking-time ${values.preferredTime === time ? "is-selected" : ""}`} key={time} onClick={() => update("preferredTime", time)} aria-pressed={values.preferredTime === time}>{time}</button>)}</div>
            <p className="booking-small-note">Your time is a preference. We’ll contact you to confirm availability.</p>
          </div>}

          {step === 3 && <div className="booking-review">
            <div className="booking-review-card"><span className="eyebrow">Your request</span><dl>
              <div><dt>Pet</dt><dd>{values.petName} · {values.dogBreed}</dd></div>
              <div><dt>Service</dt><dd>{values.service}{values.serviceOption ? ` · ${values.serviceOption}` : ""}</dd></div>
              <div><dt>Date &amp; time</dt><dd>{chosenDate} · {values.preferredTime}</dd></div>
              <div><dt>Contact</dt><dd>{values.name} · {values.phone}</dd></div>
            </dl><label className="booking-field" htmlFor="booking-notes"><span>Special instructions <small>(optional)</small></span><textarea id="booking-notes" maxLength={2000} value={values.notes} onChange={event => update("notes", event.target.value)} placeholder="Anything we should know to make your dog comfortable?" /></label></div>
            <p className="booking-price-note">We’ll confirm availability and any price details with you before the visit.</p>
          </div>}

          {error && <p className="booking-form-error" role="alert">{error}</p>}
          <div className="booking-step-actions">
            {step > 0 && <button type="button" className="booking-back" onClick={() => { setError(""); setStep(current => current - 1); }}><ArrowLeft size={15} /> Back</button>}
            {step < steps.length - 1
              ? <button type="button" className="button booking-next" onClick={nextStep}>Continue <ArrowRight size={15} /></button>
              : <button type="button" className="button booking-next" onClick={submit} disabled={busy}><span>{busy ? "Sending request…" : "Send booking request"}</span>{busy ? <PawPrint size={15} /> : <ArrowRight size={15} />}</button>}
          </div>
          <p className="booking-disclaimer">This is a booking request, not a confirmed appointment. We’ll contact you to work out the details.</p>
        </> : <div className="booking-success">
          <span className="booking-success-icon"><Check size={25} /></span><span className="eyebrow">Request received</span>
          <h2>Thanks, {values.name}.</h2>
          <p>{emailSent ? "Your request was saved and our team was notified. We’ll be in touch to confirm the details." : "Your request was saved, but our email notification did not go through. Please contact us so we can confirm we received it."}</p>
          {!emailSent && <a className="button" href="https://wa.me/94769028526" target="_blank" rel="noreferrer">Message us on WhatsApp <ArrowRight size={14} /></a>}
          <button className="booking-back" type="button" onClick={() => { setSuccess(false); setStep(0); }}>Make another request</button>
        </div>}
      </section>

      <aside className="booking-summary">
        <div className="summary-top"><span className="eyebrow">A little plan</span><h2>Booking summary</h2></div>
        <div className="summary-pet-art"><PawPrint size={64} strokeWidth={1.1} /></div>
        <dl className="summary-details">
          <div><dt>Pet</dt><dd>{values.petName || "Your dog"}{values.dogBreed ? ` · ${values.dogBreed}` : ""}</dd></div>
          <div><dt>Service</dt><dd>{values.service ? values.service.replace(" Session", "") : "Choose a service"}{values.serviceOption ? ` · ${values.serviceOption}` : ""}</dd></div>
          <div><dt>Date</dt><dd>{chosenDate}</dd></div>
          <div><dt>Time</dt><dd>{values.preferredTime || "Not selected"}</dd></div>
        </dl>
        <div className="summary-price"><span>Price</span><strong>Confirmed with you</strong></div>
        <p>Every dog is different. We’ll chat through their needs and confirm the final details with you.</p>
      </aside>
    </div>
  </div>;
}
