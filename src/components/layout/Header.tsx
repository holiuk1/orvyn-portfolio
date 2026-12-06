"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { navigation } from "@/content/site";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import styles from "./Header.module.css";

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const closeOnDesktop = () => window.innerWidth > 900 && setOpen(false);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", closeOnDesktop);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, [open]);

  // No body scroll lock: toggling overflow cancels the smooth scroll to the hash target.
  // The full-screen panel uses overscroll-behavior: contain instead.
  const close = () => setOpen(false);

  return (
    <>
      <header className={`${styles.header} ${scrolled || open ? styles.scrolled : ""}`}>
        <div className={`container ${styles.inner}`}>
          <Logo />
          <nav className={styles.nav} aria-label="Main">
            <ul>
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <Link href="/#contact" className={`btn btn--secondary btn--sm ${styles.cta}`}>
            Start a project <Icon name="arrowUpRight" />
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "close" : "menu"} size={22} />
          </button>
        </div>
      </header>

      {/* Kept outside <header>: its backdrop-filter would become the containing block of this fixed panel. */}
      <div id="mobile-menu" className={styles.mobile} hidden={!open}>
        <nav aria-label="Mobile">
          <ul>
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={close}>
                  {item.label}
                  <Icon name="arrowRight" />
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/#contact" className="btn btn--primary" onClick={close}>
            Start a project <Icon name="arrowUpRight" />
          </Link>
        </nav>
      </div>
    </>
  );
}
