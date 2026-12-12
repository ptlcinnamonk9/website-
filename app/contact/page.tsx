import Link from "next/link";
import { Mail, Phone, MapPin, ArrowRight } from "lucide-react";

export default function ContactPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="wrap page-hero-inner">
          <span className="eyebrow">Come on, say hello</span>
          <h1>
            We’d love to <em>hear from you.</em>
          </h1>
          <p>
            Got a question, a first-time pup, or just want to know if we’re the
            right fit? Drop us a line and we’ll get back to you.
          </p>
        </div>
      </section>

      <section className="section">
        <div
          className="wrap"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
            gap: 20,
          }}
        >
          <div className="panel">
            <Mail size={22} color="#402e56" />
            <h2 style={{ marginTop: 16 }}>Email us</h2>
            <p style={{ color: "var(--muted)", fontSize: 13 }}>
              We’ll get back to you as soon as we can.
            </p>
            <a className="text-link" href="mailto:hello@ptlcinnamonk9.com">
              hello@ptlcinnamonk9.com <ArrowRight size={14} />
            </a>
          </div>

          <div className="panel">
            <Phone size={22} color="#402e56" />
            <h2 style={{ marginTop: 16 }}>Give us a ring</h2>
            <p style={{ color: "var(--muted)", fontSize: 13 }}>
              Monday to Saturday, 8:00 AM – 6:00 PM.
            </p>
            <a
              className="text-link"
              href="https://wa.me/94769028526"
              target="_blank"
              rel="noreferrer"
            >
              +94 76 902 8526 <ArrowRight size={14} />
            </a>
          </div>

          <div className="panel">
            <MapPin size={22} color="#402e56" />
            <h2 style={{ marginTop: 16 }}>Find us</h2>
            <p style={{ color: "var(--muted)", fontSize: 13 }}>
              Visit us in Galle and see where the good dog days happen.
            </p>
            <a
              className="text-link"
              href="https://maps.app.goo.gl/UMyV9Gin1UmzySdy9"
              target="_blank"
              rel="noreferrer"
            >
              View location <ArrowRight size={14} />
            </a>
          </div>
        </div>

        <div className="wrap" style={{ marginTop: 32 }}>
          <div className="cta-band" style={{ padding: "40px 32px" }}>
            <div className="cta-inner">
              <div>
                <span className="eyebrow">Ready when you are</span>
                <h2>Let’s find a good day.</h2>
                <p>Book a visit and we’ll take it from there.</p>
              </div>
              <Link className="button" href="/book">
                Make a booking <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
