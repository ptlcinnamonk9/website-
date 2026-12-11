"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, PawPrint, Instagram, Facebook, Music2, MessageCircle, Youtube } from "lucide-react";
import { useSession } from "next-auth/react";

const links = [["Home", "/"], ["Our services", "/services"], ["Our little shop", "/products"], ["Past work", "/#videos"]];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  return <header className="site-header"><div className="wrap header-inner">
    <Link className="brand" href="/" aria-label="PTL Cinnamon K9 home"><span className="brand-mark"><PawPrint size={21} fill="currentColor" /></span><span className="brand-copy"><span className="brand-name">PTL Cinnamon K9</span><span className="brand-sub">Good dogs. Good days.</span></span></Link>
    <nav className="nav-links" aria-label="Main navigation">{links.map(([label, href]) => <Link href={href} key={label}>{label}</Link>)}</nav>
    <div className="nav-actions"><a className="icon-link" href="https://www.facebook.com/share/19gmEKa9aS/?mibextid=wwXIfr" target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={16} /></a><a className="icon-link" href="https://www.tiktok.com/@dog.hostel.galle?_r=1&_t=ZS-9B3oQBdYCDn" target="_blank" rel="noreferrer" aria-label="TikTok"><Music2 size={16} /></a><a className="icon-link" href="https://youtube.com/@ptlcinnamonk9?si=egQ1tKOgaKNwS3tv" target="_blank" rel="noreferrer" aria-label="YouTube"><Youtube size={16} /></a><a className="icon-link" href="https://wa.me/94769028526" target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle size={16} /></a><Link className="button header-book" href={session ? "/book" : "/login"}>Book a visit <span>↗</span></Link><button className="menu-button" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X size={21} /> : <Menu size={21} />}</button></div>
  </div>{open && <nav className="mobile-nav" aria-label="Mobile navigation">{links.map(([label, href]) => <Link href={href} key={label} onClick={() => setOpen(false)}>{label}</Link>)}<Link href={session ? "/dashboard" : "/login"} onClick={() => setOpen(false)}>{session ? "My account" : "Log in"}</Link><Link href="/contact" onClick={() => setOpen(false)}>Contact</Link></nav>}</header>;
}
