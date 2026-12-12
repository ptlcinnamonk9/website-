import Link from "next/link";
import {
  CalendarDays,
  HeartHandshake,
  PawPrint,
  Sparkles,
} from "lucide-react";

const steps = [
  {
    title: "Appointment",
    subtitle: "Online booking or WhatsApp",
    icon: CalendarDays,
    tone: "how-icon--1",
  },
  {
    title: "Consultation",
    subtitle: "Discussing your dog’s needs",
    icon: HeartHandshake,
    tone: "how-icon--2",
  },
  {
    title: "Care & Pamper",
    subtitle: "Gentle grooming, training or stay",
    icon: Sparkles,
    tone: "how-icon--3",
  },
  {
    title: "Happy Dog",
    subtitle: "Fresh, calm, and ready!",
    icon: PawPrint,
    tone: "how-icon--4",
  },
];

export function HowItWorksSplit() {
  return (
    <section className="how-cta-split">
      <div className="how-it-works">
        <h2>How It Works</h2>
        <div className="how-steps">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                style={{ display: "contents" }}
              >
                {index > 0 && (
                  <span className="how-arrow" aria-hidden="true">
                    →
                  </span>
                )}
                <div className="how-step">
                  <div className={`how-icon ${step.tone}`}>
                    <Icon size={24} strokeWidth={1.7} />
                  </div>
                  <strong>{step.title}</strong>
                  <span>{step.subtitle}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="extra-love-cta">
        <h2>Your Pet Deserves a Little Extra Love.</h2>
        <Link className="button" href="/book">
          Book Appointment
        </Link>
      </div>
    </section>
  );
}
