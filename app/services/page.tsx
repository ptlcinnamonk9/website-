import Image from "next/image";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { HowItWorksSplit } from "@/components/how-it-works-split";
import { services, signatureServices } from "@/lib/data";

const details = [
  [
    "training",
    [
      "One-to-one sessions, paced just right",
      "Puppy foundations and everyday manners",
      "Practical guidance for you to use at home",
    ],
  ],
  [
    "grooming",
    [
      "A gentle bath, brush and tidy-up",
      "Patient handling with comfort breaks",
      "We’ll chat about their coat and routine",
    ],
  ],
  [
    "hostel",
    [
      "Supervised care in a comfortable setting",
      "Time to play, rest and settle in",
      "We keep you in the loop while you’re away",
    ],
  ],
];

export default function ServicesPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="wrap page-hero-inner">
          <span className="eyebrow">Good care, whatever the day</span>
          <h1>
            Find the right kind of <em>good day.</em>
          </h1>
          <p>
            Whether your dog needs a little guidance, a proper pamper or
            somewhere lovely to stay, we’ll make sure they feel right at home.
          </p>
          <div style={{ marginTop: 22, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/book" className="button">
              Book Appointment <ArrowRight size={15} />
            </Link>
            <Link href="/contact" className="button button-outline">
              Ask a Question
            </Link>
          </div>
        </div>
      </section>

      <section className="services-showcase">
        <div className="wrap">
          <div className="showcase-header">
            <h2>Our Signature Sessions</h2>
            <p>Pick any session below to jump straight into booking.</p>
          </div>

          <div className="care-grid">
            {signatureServices.map((item) => (
              <article className="care-card" key={item.title}>
                <div className="care-card-image">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 780px) 92vw, (max-width: 1020px) 45vw, 23vw"
                  />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <Link
                  className="care-book-btn"
                  href={`/book?service=${encodeURIComponent(
                    item.service
                  )}&option=${encodeURIComponent(item.option)}`}
                >
                  Book Now
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="wrap">
        {services.map((service, i) => (
          <section
            className="service-detail"
            id={details[i][0] as string}
            key={service.number}
          >
            <div className="detail-image">
              <Image
                src={service.image}
                alt={service.title}
                fill
                sizes="(max-width: 780px) 90vw, 45vw"
              />
            </div>
            <div className="detail-copy">
              <span className="eyebrow">{service.tag}</span>
              <h2>{service.title}</h2>
              <p>{service.description}</p>
              <ul className="detail-list">
                {(details[i][1] as string[]).map((item) => (
                  <li key={item}>
                    <Check size={16} />
                    {item}
                  </li>
                ))}
              </ul>
              <p>
                Every dog is different, so we’ll talk through what works best
                for yours before we get started.
              </p>
              <Link
                className="button"
                href={`/book?service=${encodeURIComponent(
                  service.bookingService
                )}`}
              >
                Book {service.title.toLowerCase()} <ArrowRight size={14} />
              </Link>
            </div>
          </section>
        ))}
      </div>

      <HowItWorksSplit />
    </main>
  );
}
