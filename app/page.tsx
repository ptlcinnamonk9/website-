import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { HowItWorksSplit } from "@/components/how-it-works-split";
import { signatureServices, videos } from "@/lib/data";
import { getShopProducts } from "@/lib/shop";

export const dynamic = "force-dynamic";

export default async function Home() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "94769028526";
  const products = await getShopProducts();

  return (
    <main>
      {/* Split Pastel Hero */}
      <section className="hero-split">
        <div className="hero-split-copy">
          <div className="hero-split-copy-inner">
            <h1>The Perfect Care for Your Furry Friend.</h1>
            <p>
              Everything your dog needs to look, learn, and feel their best —
              gentle grooming, kind training, and a cosy hostel stay in Galle.
            </p>
            <div className="hero-split-actions">
              <Link className="button button-blush" href="/book">
                Book a Care Session
              </Link>
              <Link className="text-link" href="/services">
                Explore services <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        <div className="hero-split-media">
          <Image
            src="https://images.unsplash.com/photo-1551717743-49959800b1f6?auto=format&fit=crop&w=1200&q=85"
            alt="Happy golden dog enjoying care at PTL Cinnamon K9"
            fill
            priority
            sizes="(max-width: 780px) 100vw, 50vw"
          />
        </div>
      </section>

      {/* 4-Column Signature Services Grid */}
      <section className="services-showcase">
        <div className="wrap">
          <div className="showcase-header">
            <h2>Our Grooming &amp; Care Services</h2>
            <p>
              Thoughtful sessions crafted around your dog’s coat, pace, and
              comfort.
            </p>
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

      {/* Split Band: How It Works + Extra Love CTA */}
      <HowItWorksSplit />

      {/* Story Section */}
      <section className="story">
        <div className="wrap story-inner">
          <div className="story-image">
            <Image
              src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1000&q=85"
              alt="Dogs spending a happy day together"
              fill
              sizes="(max-width: 780px) 85vw, 40vw"
            />
            <div className="story-stamp">
              All paws
              <br />
              welcome
              <br />
              around here 🐾
            </div>
          </div>

          <div className="story-copy">
            <span className="eyebrow">A little about us</span>
            <h2>Good care starts with getting to know them.</h2>
            <p>
              No two dogs are quite alike. So we take time to learn what makes
              yours feel safe, what makes them light up, and what a good day
              looks like for them.
            </p>
            <p>
              Then we get to work, with kind hands, clear communication and a
              whole lot of love for what we do.
            </p>
            <div className="story-points">
              <div className="story-point">
                <strong>One dog at a time</strong>
                <span>Care shaped around their needs</span>
              </div>
              <div className="story-point">
                <strong>People you can trust</strong>
                <span>Friendly faces, every visit</span>
              </div>
            </div>
            <Link className="button" href="/services">
              Get to know us <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Past Work Videos */}
      <section className="section" id="videos">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">A peek at the good stuff</span>
              <h2 className="section-title">
                Little moments, <em>big wins.</em>
              </h2>
              <p>
                See what a little patience, play and pampering can do. A few of
                our favourite moments, shared with love.
              </p>
            </div>
          </div>

          <div className="video-grid">
            {videos.map((v) => (
              <article key={v.id}>
                <div className="video-frame">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${v.id}?rel=0`}
                    title={v.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
                <h3 className="video-title">{v.title}</h3>
                <span className="video-category">{v.category}</span>
              </article>
            ))}
          </div>
          <p className="video-note">
            We’ll add our own videos here soon. Got a favourite moment to share?
            Send it our way — we’d love to see it.
          </p>
        </div>
      </section>

      {/* Little Shop */}
      <section className="section product-section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">A few good things for good dogs</span>
              <h2 className="section-title">
                The <em>little</em> shop.
              </h2>
              <p>
                Handy essentials for walks, grooming days and the adventures in
                between. Have a look and ask us about anything you like.
              </p>
            </div>
            <Link className="text-link" href="/products">
              Browse the shelves <ArrowRight size={14} />
            </Link>
          </div>

          <div className="product-grid">
            {products.slice(0, 3).map((p) => (
              <article className="product-card" key={p.id}>
                <Link href="/products">
                  <div className="product-image">
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      unoptimized={p.image.startsWith("/api/")}
                      sizes="(max-width: 780px) 90vw, 30vw"
                    />
                  </div>
                </Link>
                <div className="product-info">
                  <div className="product-row">
                    <h3>{p.name}</h3>
                    <span className="product-category">{p.category}</span>
                  </div>
                  {p.price && (
                    <div className="product-price-tag">{p.price}</div>
                  )}
                  <p>{p.description}</p>
                  <a
                    className="product-inquire"
                    target="_blank"
                    rel="noreferrer"
                    href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                      `Hi! I'd like to ask about the ${p.name}.`
                    )}`}
                  >
                    <MessageCircle size={14} /> Ask us about it
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
