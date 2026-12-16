"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useState } from "react";
import { Menu, X, PawPrint, User } from "lucide-react";
import { useSession } from "next-auth/react";

const links = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Shop", href: "/products" },
  { label: "Gallery & Reviews", href: "/gallery" },
  { label: "Hostel", href: "/hostel" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link className="brand" href="/" aria-label="PTL Cinnamon K9 home">
          <span className="brand-mark">
            <PawPrint size={19} fill="currentColor" />
          </span>
          <span className="brand-copy">
            <span className="brand-name">PTL CINNAMON K9</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {links.map((item, idx) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href.startsWith("/#")
                ? false
                : pathname.startsWith(item.href);
            return (
              <Fragment key={item.label}>
                {idx > 0 && (
                  <span className="nav-sep" aria-hidden="true">
                    |
                  </span>
                )}
                <Link
                  href={item.href}
                  className={active ? "is-active" : undefined}
                >
                  {item.label}
                </Link>
              </Fragment>
            );
          })}
        </nav>

        <div className="nav-actions">
          {session?.user?.isAdmin && (
            <Link className="header-account" href="/admin">
              Admin
            </Link>
          )}
          <Link
            className="header-account"
            href={session ? "/dashboard" : "/login"}
            aria-label={session ? "My account" : "Sign in"}
            title={session ? "My account" : "Sign in"}
          >
            <User size={16} />
            <span>{session ? "Account" : "Sign in"}</span>
          </Link>

          <Link
            className="button header-book"
            href={session ? "/book" : "/login?callbackUrl=/book"}
          >
            Book Appointment
          </Link>

          <button
            className="menu-button"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {links.map((item) => (
            <Link
              href={item.href}
              key={item.label}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={session ? "/dashboard" : "/login"}
            onClick={() => setOpen(false)}
          >
            {session ? "My Account" : "Sign In"}
          </Link>
          {session?.user?.isAdmin && (
            <Link href="/admin" onClick={() => setOpen(false)}>
              Admin Panel
            </Link>
          )}
          <Link
            href={session ? "/book" : "/login?callbackUrl=/book"}
            onClick={() => setOpen(false)}
          >
            Book Appointment
          </Link>
        </nav>
      )}
    </header>
  );
}
