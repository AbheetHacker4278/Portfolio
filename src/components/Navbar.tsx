"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import FoxMascot from "@/components/FoxMascot";

export default function Navbar() {
  const pathname = usePathname();
  const isAbout = pathname === "/about";
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const scrolledRef = useRef(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => {
      const next = window.scrollY > 80;
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        setScrolled(next);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      id="main-nav"
      aria-label="Main navigation"
      className={`${mounted ? "is-in" : ""} ${
        scrolled || isAbout ? "scrolled" : ""
      }`}
    >
      <div className="nav-brand-group">
        <Link className="nav-logo" href="/" aria-label="Portfolio home">
          <span className="nav-logo-dot" aria-hidden="true" />
          <span>Portfolio</span>
        </Link>
        <FoxMascot size={34} className="nav-fox-mascot" />
      </div>

      <div className="nav-links" role="list">
        <Link href="/#works" role="listitem">
          Works
        </Link>
        <Link href="/#proof" role="listitem">
          Credentials
        </Link>
        <Link href="/#stack" role="listitem">
          Stack
        </Link>
        <Link
          href="/about"
          role="listitem"
          className={isAbout ? "is-active" : undefined}
        >
          About Me
        </Link>
      </div>

      <Link href={isAbout ? "/#contact" : "#contact"} className="nav-cta">
        Contact
      </Link>
    </nav>
  );
}
