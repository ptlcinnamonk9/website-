import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { products } from "@/lib/data";

export default function ProductsPage() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "94769028526";
  return <main><section className="page-hero"><div className="wrap page-hero-inner"><span className="eyebrow">Little things for big adventures</span><h1>A few good things for <em>good dogs.</em></h1><p>Leads, grooming bits and everyday essentials we think you’ll love. See something you like? Drop us a note and we’ll tell you more.</p></div></section><section className="section"><div className="wrap"><div className="product-grid">{products.map(p => <article className="product-card" key={p.name}><div className="product-image"><Image src={p.image} alt={p.name} fill sizes="(max-width: 760px) 45vw, 33vw" /></div><div className="product-info"><div className="product-row"><h3>{p.name}</h3><span className="product-category">{p.category}</span></div><p>{p.description}</p><a className="product-inquire" target="_blank" rel="noreferrer" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi! I'd like to ask about the ${p.name}.`)}`}><MessageCircle size={14} /> Inquire via WhatsApp</a></div></article>)}</div></div></section></main>;
}
