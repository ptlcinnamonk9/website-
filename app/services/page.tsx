import Image from "next/image";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { services } from "@/lib/data";

const details = [
  ["training", ["One-to-one sessions, paced just right", "Puppy foundations and everyday manners", "Practical guidance for you to use at home"]],
  ["grooming", ["A gentle bath, brush and tidy-up", "Patient handling with comfort breaks", "We’ll chat about their coat and routine"]],
  ["hostel", ["Supervised care in a comfortable setting", "Time to play, rest and settle in", "We keep you in the loop while you’re away"]],
];

export default function ServicesPage() { return <main><section className="page-hero"><div className="wrap page-hero-inner"><span className="eyebrow">Good care, whatever the day</span><h1>Find the right kind of <em>good day.</em></h1><p>Whether your dog needs a little guidance, a proper pamper or somewhere lovely to stay, we’ll make sure they feel right at home.</p><Link href="/book" className="button" style={{ marginTop: 19 }}>Let’s make a plan <ArrowRight size={15} /></Link></div></section><div className="wrap">{services.map((service, i) => <section className="service-detail" id={details[i][0] as string} key={service.number}><div className="detail-image"><Image src={service.image} alt={service.title} fill sizes="(max-width: 760px) 90vw, 45vw" /></div><div className="detail-copy"><span className="eyebrow">{service.tag}</span><h2>{service.title}</h2><p>{service.description}</p><ul className="detail-list">{(details[i][1] as string[]).map(item => <li key={item}><Check size={16} />{item}</li>)}</ul><p>Every dog is different, so we’ll talk through what works best for yours before we get started.</p><Link className="button" href="/book">Ask about {service.title.toLowerCase()} <ArrowRight size={14} /></Link></div></section>)}</div><section className="cta-band"><div className="wrap cta-inner"><div><span className="eyebrow">Questions? We’re all ears</span><h2>We can help find a good fit.</h2><p>Tell us a little about your dog and we’ll take it from there.</p></div><Link className="button" href="/contact">Get in touch <ArrowRight size={14} /></Link></div></section></main>; }
