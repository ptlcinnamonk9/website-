"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  PawPrint,
} from "lucide-react";

export type Service = "Training Session" | "Grooming" | "Hostel Stay";

type BookingValues = {
  petName: string;
  dogBreed: string;
  dogAge: string;
  dogSize: "" | "Small" | "Medium" | "Large";
  name: string;
  phone: string;
  service: Service;
  serviceOption: string;
  preferredAt: string;
  preferredTime: string;
  notes: string;
};

const steps = ["Pet Details", "Choose Service", "Date & Time", "Confirmation"];

const serviceMeta: Record<
  Service,
  { label: string; options: string[] }
> = {
  Grooming: {
    label: "Gentle Grooming",
    options: ["Full groom", "Bath & blow dry", "Brush & tidy", "Nail trim"],
  },
  "Training Session": {
    label: "Dog Training",
    options: [
      "Puppy foundations",
      "Everyday manners",
      "One-to-one guidance",
    ],
  },
  "Hostel Stay": {
    label: "Hostel Stay",
    options: ["Day care", "Overnight stay", "Extended stay"],
  },
};

const timeSlots = [
  "9:00 AM",
  "10:30 AM",
  "12:00 PM",
  "2:00 PM",
  "3:30 PM",
  "4:30 PM",
];

const sizes: Array<"Small" | "Medium" | "Large"> = ["Small", "Medium", "Large"];
const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function toLocalIsoDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function BookingForm({
  name,
  email,
  phone,
  initialService,
  initialOption,
}: {
  name: string;
  email: string;
  phone: string;
  initialService?: Service;
  initialOption?: string;
}) {
  const router = useRouter();
  const resolvedService: Service =
    initialService && serviceMeta[initialService]
      ? initialService
      : "Grooming";
  const resolvedOption =
    initialOption &&
    serviceMeta[resolvedService].options.includes(initialOption)
      ? initialOption
      : serviceMeta[resolvedService].options[0];

  const today = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, []);
  const todayIso = useMemo(() => toLocalIsoDate(today), [today]);

  const [viewMonth, setViewMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [customerEmailSent, setCustomerEmailSent] = useState(false);
  const [busyByDate, setBusyByDate] = useState<Record<string, string[]>>({});
  const [availabilityLoading, setAvailabilityLoading] = useState(false);

  const [values, setValues] = useState<BookingValues>({
    petName: "",
    dogBreed: "",
    dogAge: "",
    dogSize: "Medium",
    name,
    phone,
    service: resolvedService,
    serviceOption: resolvedOption,
    preferredAt: "",
    preferredTime: "",
    notes: "",
  });

  function update<K extends keyof BookingValues>(key: K, value: BookingValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function selectService(service: Service) {
    setValues((current) => ({
      ...current,
      service,
      serviceOption: serviceMeta[service].options[0],
    }));
  }

  const monthKey = `${viewMonth.getFullYear()}-${String(viewMonth.getMonth() + 1).padStart(2, "0")}`;

  useEffect(() => {
    let active = true;
    setAvailabilityLoading(true);
    fetch(`/api/availability?month=${monthKey}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load availability.");
        return response.json() as Promise<{ busyByDate?: Record<string, string[]> }>;
      })
      .then((data) => {
        if (active) setBusyByDate(data.busyByDate || {});
      })
      .catch(() => {
        if (active) setBusyByDate({});
      })
      .finally(() => {
        if (active) setAvailabilityLoading(false);
      });
    return () => { active = false; };
  }, [monthKey]);

  // Step completion calculation for progress bar
  const petDetailsDone = Boolean(
    values.petName.trim() &&
      values.dogBreed.trim() &&
      values.dogAge.trim() &&
      values.dogSize &&
      values.name.trim() &&
      values.phone.trim()
  );
  const serviceDone = Boolean(values.service && values.serviceOption);
  const dateTimeDone = Boolean(values.preferredAt && values.preferredTime);

  const currentStepIndex = success
    ? 3
    : !petDetailsDone
    ? 0
    : !serviceDone
    ? 1
    : !dateTimeDone
    ? 2
    : 3;

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Calendar grid days
  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{
      day: number | null;
      iso: string;
      disabled: boolean;
      isToday: boolean;
    }> = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, iso: `empty-${i}`, disabled: true, isToday: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(year, month, d);
      const iso = toLocalIsoDate(cellDate);
      cells.push({
        day: d,
        iso,
        disabled: cellDate < today || (busyByDate[iso]?.length || 0) >= timeSlots.length,
        isToday: iso === todayIso,
      });
    }
    return cells;
  }, [viewMonth, today, todayIso, busyByDate]);

  const monthTitle = viewMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const formattedDate = values.preferredAt
    ? new Date(`${values.preferredAt}T12:00:00`).toLocaleDateString("en-LK", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "[Selected]";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (
      ![
        values.petName,
        values.dogBreed,
        values.dogAge,
        values.dogSize,
        values.name,
        values.phone,
      ].every((v) => v.trim())
    ) {
      setError("Please fill in your dog’s details and your contact details.");
      scrollToSection("step-pet-details");
      return;
    }

    if (!/^\+?[0-9][0-9\s().-]{6,29}$/.test(values.phone.trim())) {
      setError("Please enter a valid mobile number (e.g. +94 77 123 4567).");
      scrollToSection("step-pet-details");
      return;
    }

    if (!values.service || !values.serviceOption) {
      setError("Please choose a service and session option.");
      scrollToSection("step-choose-service");
      return;
    }

    if (!values.preferredAt || !values.preferredTime) {
      setError("Please select a preferred date from the calendar and a time slot.");
      scrollToSection("step-date-time");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        body: JSON.stringify(values),
        headers: { "Content-Type": "application/json" },
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "We couldn’t send that just now.");
      }
      setEmailSent(Boolean(result.emailSent));
      setCustomerEmailSent(Boolean(result.customerEmailSent));
      setSuccess(true);
      router.refresh();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "We couldn’t send that just now."
      );
    } finally {
      setBusy(false);
    }
  }

  const stepSectionIds = [
    "step-pet-details",
    "step-choose-service",
    "step-date-time",
    "step-confirmation",
  ];

  return (
    <>
      {/* White 4-step progress strip */}
      <div className="booking-progress-bar">
        <div className="wrap">
          <div className="booking-progress" aria-label="Booking steps">
            {steps.map((label, index) => {
              const isDone =
                (index === 0 && petDetailsDone) ||
                (index === 1 && serviceDone && petDetailsDone) ||
                (index === 2 && dateTimeDone) ||
                (index === 3 && success);
              const isCurrent = index === currentStepIndex;

              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => scrollToSection(stepSectionIds[index])}
                  className={`booking-progress-step ${
                    isCurrent ? "is-current" : ""
                  } ${isDone ? "is-done" : ""}`}
                >
                  <span className="progress-number">
                    {isDone && index < currentStepIndex ? (
                      <Check size={15} />
                    ) : (
                      `0${index + 1}`
                    )}
                  </span>
                  <span>{label}</span>
                  {index < steps.length - 1 && (
                    <span className="progress-arrow" aria-hidden="true">
                      ⟶
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Warm Cream Form Canvas + Sticky Pink Summary */}
      <div className="booking-canvas">
        <div className="wrap">
          <div className="booking-wizard-layout">
            {!success ? (
              <form className="booking-form-column" onSubmit={submit} noValidate>
                {/* Pet Details */}
                <section className="booking-block" id="step-pet-details">
                  <h2 className="booking-block-title">Pet Details</h2>
                  <div className="booking-pet-grid">
                    <label className="booking-field" htmlFor="petName">
                      <span className="booking-field-label">Pet Name</span>
                      <input
                        id="petName"
                        className="booking-pill-input"
                        type="text"
                        placeholder="Pet Name (e.g. Cinnamon)"
                        maxLength={100}
                        value={values.petName}
                        onChange={(e) => update("petName", e.target.value)}
                      />
                    </label>

                    <label className="booking-field" htmlFor="dogAge">
                      <span className="booking-field-label">Age</span>
                      <input
                        id="dogAge"
                        className="booking-pill-input"
                        type="text"
                        placeholder="Age (e.g. 2 years)"
                        maxLength={40}
                        value={values.dogAge}
                        onChange={(e) => update("dogAge", e.target.value)}
                      />
                    </label>

                    <label className="booking-field" htmlFor="dogBreed">
                      <span className="booking-field-label">Breed</span>
                      <input
                        id="dogBreed"
                        className="booking-pill-input"
                        type="text"
                        placeholder="Breed (e.g. Golden Retriever)"
                        maxLength={80}
                        value={values.dogBreed}
                        onChange={(e) => update("dogBreed", e.target.value)}
                      />
                    </label>

                    <div className="booking-field">
                      <span className="booking-field-label">Pet Size</span>
                      <div
                        className="size-segmented"
                        role="group"
                        aria-label="Pet Size"
                      >
                        {sizes.map((size) => (
                          <button
                            key={size}
                            type="button"
                            className={
                              values.dogSize === size ? "is-selected" : ""
                            }
                            onClick={() => update("dogSize", size)}
                            aria-pressed={values.dogSize === size}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Contact Details */}
                <section className="booking-block">
                  <h2 className="booking-block-title">Contact Details</h2>
                  <div className="booking-contact-grid">
                    <label className="booking-field" htmlFor="ownerName">
                      <input
                        id="ownerName"
                        className="booking-pill-input"
                        type="text"
                        placeholder="Owner Name"
                        maxLength={100}
                        value={values.name}
                        onChange={(e) => update("name", e.target.value)}
                      />
                    </label>

                    <label className="booking-field" htmlFor="ownerEmail">
                      <input
                        id="ownerEmail"
                        className="booking-pill-input"
                        type="email"
                        value={email}
                        readOnly
                        aria-readonly="true"
                      />
                    </label>

                    <label className="booking-field" htmlFor="ownerPhone">
                      <input
                        id="ownerPhone"
                        className="booking-pill-input"
                        type="tel"
                        placeholder="Phone Number (+94...)"
                        maxLength={30}
                        value={values.phone}
                        onChange={(e) => update("phone", e.target.value)}
                      />
                    </label>
                  </div>
                </section>

                {/* Choose A Service */}
                <section className="booking-block" id="step-choose-service">
                  <div className="booking-block-title">
                    <span>Choose A Service</span>
                    <div
                      className="service-category-tabs"
                      role="tablist"
                      aria-label="Service Category"
                    >
                      {(Object.keys(serviceMeta) as Service[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={values.service === key}
                          className={`service-tab-btn ${
                            values.service === key ? "is-active" : ""
                          }`}
                          onClick={() => selectService(key)}
                        >
                          {serviceMeta[key].label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="service-pill-list">
                    {serviceMeta[values.service].options.map((option) => {
                      const selected = values.serviceOption === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          className={`service-radio-pill ${
                            selected ? "is-selected" : ""
                          }`}
                          onClick={() => update("serviceOption", option)}
                          aria-pressed={selected}
                        >
                          <span className="radio-dot" aria-hidden="true" />
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Choose Date & Time */}
                <section className="booking-block" id="step-date-time">
                  <h2 className="booking-block-title">Choose Date &amp; Time</h2>
                  <div className="date-time-split">
                    {/* Interactive Month Calendar */}
                    <div className="mini-calendar">
                      <div className="calendar-head">
                        <button
                          type="button"
                          className="calendar-nav-btn"
                          aria-label="Previous month"
                          onClick={() =>
                            setViewMonth(
                              (prev) =>
                                new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                            )
                          }
                        >
                          <ChevronLeft size={14} />
                        </button>
                        <strong>{monthTitle}</strong>
                        <button
                          type="button"
                          className="calendar-nav-btn"
                          aria-label="Next month"
                          onClick={() =>
                            setViewMonth(
                              (prev) =>
                                new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                            )
                          }
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>

                      <div className="calendar-weekdays">
                        {weekdays.map((day) => (
                          <span key={day}>{day}</span>
                        ))}
                      </div>

                      <div className="calendar-days">
                        {calendarDays.map((cell) =>
                          cell.day === null ? (
                            <span key={cell.iso} />
                          ) : (
                            <button
                              key={cell.iso}
                              type="button"
                              disabled={cell.disabled}
                              className={`calendar-day ${
                                values.preferredAt === cell.iso
                                  ? "is-selected"
                                  : ""
                              } ${cell.isToday ? "is-today" : ""}`}
                              onClick={() => {
                                update("preferredAt", cell.iso);
                                const busyTimes = busyByDate[cell.iso] || [];
                                if (busyTimes.includes(values.preferredTime)) {
                                  update("preferredTime", timeSlots.find((slot) => !busyTimes.includes(slot)) || "");
                                }
                              }}
                              aria-label={`Select ${cell.iso}`}
                            >
                              {cell.day}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    {/* Time Slot Pills */}
                    <div className="time-slot-grid">
                      {timeSlots.map((slot) => {
                        const selected = values.preferredTime === slot;
                        const booked = Boolean(values.preferredAt && busyByDate[values.preferredAt]?.includes(slot));
                        return (
                          <button
                            key={slot}
                            type="button"
                            className={`time-pill ${
                              selected ? "is-selected" : ""
                            } ${booked ? "is-booked" : ""}`}
                            disabled={!values.preferredAt || booked || availabilityLoading}
                            onClick={() => update("preferredTime", slot)}
                            aria-pressed={selected}
                            aria-label={`${slot}${booked ? ", booked" : ""}`}
                          >
                            {slot}{booked ? <small>Booked</small> : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <p className="availability-hint" role="status">
                    {availabilityLoading
                      ? "Checking available times…"
                      : values.preferredAt
                        ? "Booked times are disabled. Your request is confirmed only after our team contacts you."
                        : "Select a date to see which times are available."}
                  </p>
                </section>

                {/* Special Instructions + Submit */}
                <section className="booking-block" id="step-confirmation">
                  <label htmlFor="booking-notes">
                    <span className="booking-block-title">
                      Special Instructions
                    </span>
                  </label>
                  <textarea
                    id="booking-notes"
                    className="booking-textarea"
                    maxLength={2000}
                    placeholder="Anything we should know to keep your dog comfortable? (Allergies, temperament, favourite treats...)"
                    value={values.notes}
                    onChange={(e) => update("notes", e.target.value)}
                  />
                </section>

                {error && (
                  <p className="booking-form-error" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="booking-submit-btn"
                  disabled={busy}
                >
                  {busy ? (
                    <>
                      <PawPrint size={16} /> Sending Appointment Request…
                    </>
                  ) : (
                    "Confirm Appointment"
                  )}
                </button>
              </form>
            ) : (
              <div className="booking-success-card">
                <div className="booking-success-icon">
                  <Check size={24} />
                </div>
                <span className="eyebrow">04 · Request Confirmed</span>
                <h2>Thanks, {values.name}.</h2>
                <p>
                  {customerEmailSent
                    ? "Your request was saved and a receipt was emailed to you. We’ll contact you to confirm availability and the final details."
                    : "Your request was saved, but we couldn’t email your receipt. Please message us on WhatsApp so we can confirm we received it."}
                </p>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <Link className="button" href="/dashboard">
                    View My Bookings <ArrowRight size={14} />
                  </Link>
                  {!customerEmailSent && (
                    <a
                      className="button button-blush"
                      href="https://wa.me/94769028526"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Message on WhatsApp
                    </a>
                  )}
                  <button
                    type="button"
                    className="button button-outline"
                    onClick={() => {
                      setSuccess(false);
                      setError("");
                    }}
                  >
                    Book Another Session
                  </button>
                </div>
              </div>
            )}

            {/* Sticky Pink Booking Summary Card */}
            <aside className="booking-summary-card" aria-label="Booking Summary">
              <h2>
                Booking
                <br />
                Summary
              </h2>

              <div className="summary-lines">
                <div>
                  <strong>Pet:</strong>{" "}
                  {values.petName.trim() || "[Selected]"}
                  {values.dogBreed.trim() ? ` (${values.dogBreed.trim()})` : ""}
                  {values.dogSize ? ` · ${values.dogSize}` : ""}
                </div>
                <div>
                  <strong>Service:</strong> {serviceMeta[values.service].label}
                  {values.serviceOption ? ` — ${values.serviceOption}` : ""}
                </div>
                <div>
                  <strong>Date:</strong> {formattedDate}
                </div>
                <div>
                  <strong>Time:</strong> {values.preferredTime || "[Selected]"}
                </div>
              </div>

              <div className="summary-price-line">
                Estimated Price: Confirmed with you
              </div>

              <div className="summary-dog-circle">
                <Image
                  src="https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=700&q=85"
                  alt="Happy dog ready for pampering"
                  fill
                  sizes="150px"
                />
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
