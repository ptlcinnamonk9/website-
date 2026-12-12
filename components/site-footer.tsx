import Link from "next/link";
import { PawPrint } from "lucide-react";
import { SocialLinks } from "@/components/social-icons";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-main">
          <div className="footer-brand">
            <Link className="brand" href="/">
              <span className="brand-mark footer-mark">
                <PawPrint size={18} fill="currentColor" />
              </span>
              <span className="brand-copy">
                <span className="brand-name">PTL CINNAMON K9</span>
              </span>
            </Link>
            <p>
              Good dogs, good people and thoughtful care in Galle — training,
              gentle grooming and a cosy hostel stay.
            </p>
            <SocialLinks className="footer-social" />
          </div>

          <div className="footer-col">
            <h4>Quick links</h4>
            <Link href="/">Home</Link>
            <Link href="/services">Services</Link>
            <Link href="/products">Little Shop</Link>
            <Link href="/#videos">Past Work</Link>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <Link href="/book">Book Appointment</Link>
            <Link href="/dashboard">My Account</Link>
            <Link href="/login">Customer Sign In</Link>
            <Link href="/contact">Contact Us</Link>
          </div>

          <div className="footer-col">
            <h4>Opening Hours</h4>
            <a href="tel:+94769028526">+94 76 902 8526</a>
            <a href="mailto:hello@ptlcinnamonk9.com">hello@ptlcinnamonk9.com</a>
            <p>
              Monday – Saturday
              <br />
              8:00 AM – 6:00 PM
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            Copyright © {new Date().getFullYear()} PTL Cinnamon K9. All rights
            reserved.
          </span>
          <span>Good dogs. Good days. 🐾</span>
        </div>
      </div>
    </footer>
  );
}
