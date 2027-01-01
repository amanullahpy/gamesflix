"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

const LINKS = [
  { href: "/popular", text: "Popular" },
  { href: "/news", text: "News" },
  { href: "/services", text: "Services" },
  { href: "/about", text: "About" },
  { href: "/contact", text: "Contact" },
  { href: "https://amanullah-portfolio.vercel.app/", text: "Developer", external: true },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu with Escape and when the page changes.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);
  useEffect(() => setIsOpen(false), [pathname]);

  const solid = isScrolled || isOpen;

  const linkClass = (href) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      pathname === href ? "text-white bg-ink-800" : "text-ink-300 hover:text-white hover:bg-ink-800/60"
    }`;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors ${
        solid ? "bg-ink-950/95 backdrop-blur border-b border-ink-800" : "bg-gradient-to-b from-ink-950/80 to-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 min-h-[44px]" aria-label="GameFlex home">
          <Image width={36} height={36} src="/logo.png" alt="" className="rounded-full" priority />
          <span className="font-display text-xl font-bold text-white">GameFlex</span>
        </Link>

        <nav aria-label="Main" className="hidden md:flex items-center gap-1">
          {LINKS.map((link) =>
            link.external ? (
              <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass(link.href)}>
                {link.text}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={linkClass(link.href)}
                aria-current={pathname === link.href ? "page" : undefined}
              >
                {link.text}
              </Link>
            )
          )}
        </nav>

        <button
          type="button"
          className="md:hidden w-11 h-11 inline-flex items-center justify-center rounded-lg text-white hover:bg-ink-800"
          onClick={() => setIsOpen((v) => !v)}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
        >
          {isOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
        </button>
      </div>

      {isOpen && (
        <nav id="mobile-menu" aria-label="Main" className="md:hidden border-t border-ink-800 bg-ink-950 px-4 pb-4 pt-2">
          {LINKS.map((link) =>
            link.external ? (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center min-h-[48px] px-3 rounded-md text-base text-ink-200 hover:bg-ink-800"
              >
                {link.text}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`flex items-center min-h-[48px] px-3 rounded-md text-base ${
                  pathname === link.href ? "text-white bg-ink-800" : "text-ink-200 hover:bg-ink-800"
                }`}
              >
                {link.text}
              </Link>
            )
          )}
        </nav>
      )}
    </header>
  );
};

export default Navbar;
